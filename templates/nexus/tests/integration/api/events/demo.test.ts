// @vitest-environment node
/**
 * Phase 3.5 — /api/events/demo integration test.
 *
 * Asserts:
 *   1. Authenticated GET returns 200 + SSE headers and streams events
 *      published to the `demo` channel in `data: <json>\n\n` frame format.
 *   2. Unauthenticated GET (when SITE_CONFIG.events.requireAuth is true and
 *      no session present) returns 401 with no stream body.
 */
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { eventBus } from '@/lib/events/bus';

vi.mock('@/lib/logger', () => ({
  logger: {
    error: vi.fn(),
    debug: vi.fn(),
    info: vi.fn(),
    warn: vi.fn(),
  },
}));

// Per-test session mocking: each test resets the mock to its desired return.
vi.mock('@/lib/auth/get-session', () => ({
  getSession: vi.fn(async () => null),
  getBrowserStreamSession: vi.fn(async () => null),
}));

const DECODER = new TextDecoder();

async function callRoute(): Promise<Response> {
  const { GET } = await import('@/app/api/events/demo/route');
  const ac = new AbortController();
  const req = new Request('http://localhost/api/events/demo') as Request & {
    signal: AbortSignal;
  };
  // Splice in our abort signal so we can tear down the stream from the test.
  Object.defineProperty(req, 'signal', { value: ac.signal });
  const res = await GET(req as unknown as import('next/server').NextRequest);
  // Stash the controller on the response object for cleanup.
  (res as unknown as { __abort: () => void }).__abort = () => ac.abort();
  return res;
}

describe('GET /api/events/demo', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('streams events to authenticated subscribers', async () => {
    const { getSession } = await import('@/lib/auth/get-session');
    const { getBrowserStreamSession } = await import('@/lib/auth/get-session');
    // Cast through unknown — per-template SessionUser shapes vary (for example, some kits
    // add `emailVerified`). The route only checks `session !== null`, not
    // payload shape, so widening here is safe.
    vi.mocked(getSession).mockResolvedValue({
      userId: 'u1',
      role: 'user',
    } as unknown as Awaited<ReturnType<typeof getSession>>);
    vi.mocked(getBrowserStreamSession).mockResolvedValue({
      userId: 'u1',
      role: 'user',
    } as unknown as Awaited<ReturnType<typeof getBrowserStreamSession>>);

    const res = await callRoute();
    expect(res.status).toBe(200);
    expect(res.headers.get('Content-Type')).toBe('text/event-stream');
    expect(res.headers.get('X-Accel-Buffering')).toBe('no');

    const reader = res.body!.getReader();
    // Wait a tick for the stream's start() callback to subscribe to the bus.
    await Promise.resolve();
    eventBus.publish('demo', { hello: 'world' });

    const { value, done } = await reader.read();
    expect(done).toBe(false);
    const chunk = DECODER.decode(value);
    expect(chunk).toBe('data: {"hello":"world"}\n\n');

    (res as unknown as { __abort: () => void }).__abort();
    await reader.cancel().catch(() => {});
  });

  it('rejects unauthenticated requests with 401 and no stream', async () => {
    const { getSession } = await import('@/lib/auth/get-session');
    const { getBrowserStreamSession } = await import('@/lib/auth/get-session');
    vi.mocked(getSession).mockResolvedValue(null);
    vi.mocked(getBrowserStreamSession).mockResolvedValue(null);

    const res = await callRoute();
    expect(res.status).toBe(401);
    expect(res.headers.get('Content-Type')).toBe('application/json');
    const body = (await res.json()) as { error: { code: string } };
    expect(body.error.code).toBe('UNAUTHORIZED');
  });
});
