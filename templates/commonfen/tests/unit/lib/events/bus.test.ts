// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { eventBus } from '@/lib/events/bus';

vi.mock('@/lib/logger', () => ({
  logger: {
    error: vi.fn(),
    debug: vi.fn(),
  },
}));

describe('eventBus', () => {
  // Each test uses a unique channel so the singleton bus stays isolated.
  let channelCounter = 0;
  const nextChannel = () => `test:${Date.now()}:${++channelCounter}`;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('delivers a published event to a subscriber', () => {
    const channel = nextChannel();
    const listener = vi.fn();
    const unsub = eventBus.subscribe<{ msg: string }>(channel, listener);

    eventBus.publish(channel, { msg: 'hello' });

    expect(listener).toHaveBeenCalledTimes(1);
    expect(listener).toHaveBeenCalledWith({ msg: 'hello' });
    unsub();
  });

  it('delivers to multiple subscribers on the same channel', () => {
    const channel = nextChannel();
    const a = vi.fn();
    const b = vi.fn();
    const ua = eventBus.subscribe(channel, a);
    const ub = eventBus.subscribe(channel, b);

    eventBus.publish(channel, 'evt');

    expect(a).toHaveBeenCalledWith('evt');
    expect(b).toHaveBeenCalledWith('evt');
    ua();
    ub();
  });

  it('does not deliver to subscribers of other channels', () => {
    const a = nextChannel();
    const b = nextChannel();
    const listenerA = vi.fn();
    const listenerB = vi.fn();
    const ua = eventBus.subscribe(a, listenerA);
    const ub = eventBus.subscribe(b, listenerB);

    eventBus.publish(a, 1);

    expect(listenerA).toHaveBeenCalledWith(1);
    expect(listenerB).not.toHaveBeenCalled();
    ua();
    ub();
  });

  it('unsubscribe removes the listener and is idempotent', () => {
    const channel = nextChannel();
    const listener = vi.fn();
    const unsub = eventBus.subscribe(channel, listener);

    unsub();
    eventBus.publish(channel, 'never');
    expect(listener).not.toHaveBeenCalled();

    // Calling unsubscribe a second time is a no-op (no throw).
    expect(() => unsub()).not.toThrow();
    expect(eventBus.listenerCount(channel)).toBe(0);
  });

  it('isolates listener errors: a throwing listener does not block siblings', async () => {
    const channel = nextChannel();
    const { logger } = await import('@/lib/logger');
    const bad = vi.fn(() => {
      throw new Error('boom');
    });
    const good = vi.fn();
    const ua = eventBus.subscribe(channel, bad);
    const ub = eventBus.subscribe(channel, good);

    eventBus.publish(channel, 'x');

    expect(bad).toHaveBeenCalled();
    expect(good).toHaveBeenCalledWith('x');
    expect(logger.error).toHaveBeenCalledWith(
      expect.objectContaining({ channel }),
      'Event bus listener threw',
    );
    ua();
    ub();
  });

  it('publish to an empty channel is a no-op', () => {
    const channel = nextChannel();
    expect(() => eventBus.publish(channel, 'nobody')).not.toThrow();
    expect(eventBus.listenerCount(channel)).toBe(0);
  });

  it('listenerCount and channelCount diagnostics track subscriptions', () => {
    const ch1 = nextChannel();
    const ch2 = nextChannel();
    const baseline = eventBus.channelCount();

    const u1 = eventBus.subscribe(ch1, () => {});
    const u2 = eventBus.subscribe(ch1, () => {});
    const u3 = eventBus.subscribe(ch2, () => {});

    expect(eventBus.listenerCount(ch1)).toBe(2);
    expect(eventBus.listenerCount(ch2)).toBe(1);
    expect(eventBus.channelCount()).toBe(baseline + 2);

    u1();
    u2();
    expect(eventBus.listenerCount(ch1)).toBe(0);
    expect(eventBus.channelCount()).toBe(baseline + 1);

    u3();
    expect(eventBus.channelCount()).toBe(baseline);
  });
});
