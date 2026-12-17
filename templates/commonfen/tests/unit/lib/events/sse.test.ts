// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createSSEResponse } from '@/lib/events/sse';
import { eventBus } from '@/lib/events/bus';

vi.mock('@/lib/logger', () => ({
  logger: {
    error: vi.fn(),
    debug: vi.fn(),
  },
}));

const DECODER = new TextDecoder();

/**
 * Drain the next chunk from a ReadableStream reader and return it as a string.
 * Returns `null` if the stream is done.
 */
async function readChunk(reader: ReadableStreamDefaultReader<Uint8Array>): Promise<string | null> {
  const { value, done } = await reader.read();
  if (done) return null;
  return DECODER.decode(value);
}

describe('createSSEResponse', () => {
  let channelCounter = 0;
  const nextChannel = () => `sse-test:${Date.now()}:${++channelCounter}`;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('returns 401 JSON when authorize() resolves false and never opens a stream', async () => {
    const res = await createSSEResponse({
      channel: nextChannel(),
      authorize: () => false,
    });

    expect(res.status).toBe(401);
    expect(res.headers.get('Content-Type')).toBe('application/json');
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('UNAUTHORIZED');
  });

  it('returns 401 when authorize() throws', async () => {
    const res = await createSSEResponse({
      channel: nextChannel(),
      authorize: () => {
        throw new Error('auth blew up');
      },
    });
    expect(res.status).toBe(401);
  });

  it('sets the SSE response headers required by spec', async () => {
    const ac = new AbortController();
    const res = await createSSEResponse({
      channel: nextChannel(),
      signal: ac.signal,
    });
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('text/event-stream');
    expect(res.headers.get('Cache-Control')).toBe('no-cache, no-transform');
    expect(res.headers.get('Connection')).toBe('keep-alive');
    expect(res.headers.get('X-Accel-Buffering')).toBe('no');

    ac.abort();
    // Drain so the stream cleans up.
    await res.body?.cancel().catch(() => {});
  });

  it('streams a published event in `data: <json>\\n\\n` frame format', async () => {
    const channel = nextChannel();
    const ac = new AbortController();
    const res = await createSSEResponse<{ id: number }>({
      channel,
      signal: ac.signal,
    });

    const reader = res.body!.getReader();
    // Allow the start callback to wire the subscription before publishing.
    await Promise.resolve();
    eventBus.publish(channel, { id: 42 });

    const chunk = await readChunk(reader);
    expect(chunk).toBe('data: {"id":42}\n\n');

    ac.abort();
    await reader.cancel().catch(() => {});
  });

  it('uses the custom serializer when provided', async () => {
    const channel = nextChannel();
    const ac = new AbortController();
    const res = await createSSEResponse<{ id: number; secret: string }>({
      channel,
      signal: ac.signal,
      serialize: (e) => JSON.stringify({ id: e.id }), // strip secret
    });
    const reader = res.body!.getReader();
    await Promise.resolve();
    eventBus.publish(channel, { id: 1, secret: 'shhh' });
    const chunk = await readChunk(reader);
    expect(chunk).toBe('data: {"id":1}\n\n');
    expect(chunk).not.toContain('secret');
    ac.abort();
    await reader.cancel().catch(() => {});
  });

  it('emits keep-alive ping frames at the configured interval', async () => {
    vi.useFakeTimers();
    const channel = nextChannel();
    const ac = new AbortController();
    const res = await createSSEResponse({
      channel,
      signal: ac.signal,
      keepAliveSeconds: 5,
    });
    const reader = res.body!.getReader();

    // Advance past the first ping interval.
    await vi.advanceTimersByTimeAsync(5_000);
    const chunk = await readChunk(reader);
    expect(chunk).toBe(': ping\n\n');

    ac.abort();
    await reader.cancel().catch(() => {});
  });

  it('unsubscribes from the bus on abort (no listener leak)', async () => {
    const channel = nextChannel();
    const baseline = eventBus.listenerCount(channel);
    const ac = new AbortController();
    const res = await createSSEResponse({
      channel,
      signal: ac.signal,
    });
    // Wait a tick so the start callback runs and subscribe() is invoked.
    await Promise.resolve();
    expect(eventBus.listenerCount(channel)).toBe(baseline + 1);

    ac.abort();
    // Drain stream so cancel propagates.
    await res.body?.cancel().catch(() => {});
    // Allow microtasks to flush.
    await Promise.resolve();
    expect(eventBus.listenerCount(channel)).toBe(baseline);
  });

  it('runs onConnect AFTER subscription is in place', async () => {
    const channel = nextChannel();
    const ac = new AbortController();
    const order: string[] = [];

    const res = await createSSEResponse({
      channel,
      signal: ac.signal,
      onConnect: () => {
        order.push('onConnect');
        // Replay-on-connect: publishing here must reach this connection.
        eventBus.publish(channel, { replay: true });
      },
    });
    const reader = res.body!.getReader();
    // Flush microtasks: start() runs, subscribe registers, onConnect fires.
    await Promise.resolve();
    await Promise.resolve();

    const chunk = await readChunk(reader);
    expect(chunk).toBe('data: {"replay":true}\n\n');
    expect(order).toEqual(['onConnect']);

    ac.abort();
    await reader.cancel().catch(() => {});
  });
});
