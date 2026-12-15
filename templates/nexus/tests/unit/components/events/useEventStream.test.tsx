// @vitest-environment jsdom
/**
 * Phase 3.5 - useEventStream hook tests.
 *
 * jsdom does NOT ship a native EventSource; we install a controllable mock
 * onto `globalThis` in `beforeEach` so we can simulate open / message / error
 * lifecycle deterministically without polyfills.
 */
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useEventStream } from '@/components/events/useEventStream';

interface MockEventSourceInstance {
  url: string;
  readyState: number;
  onopen: ((this: EventSource, ev: Event) => void) | null;
  onmessage: ((this: EventSource, ev: MessageEvent) => void) | null;
  onerror: ((this: EventSource, ev: Event) => void) | null;
  close: () => void;
  __triggerOpen: () => void;
  __triggerMessage: (data: string) => void;
  __triggerError: () => void;
  __closed: boolean;
}

const instances: MockEventSourceInstance[] = [];

class MockEventSource implements MockEventSourceInstance {
  url: string;
  readyState = 0;
  onopen: ((this: EventSource, ev: Event) => void) | null = null;
  onmessage: ((this: EventSource, ev: MessageEvent) => void) | null = null;
  onerror: ((this: EventSource, ev: Event) => void) | null = null;
  __closed = false;

  constructor(url: string) {
    this.url = url;
    instances.push(this);
  }
  close() {
    this.__closed = true;
    this.readyState = 2;
  }
  __triggerOpen() {
    this.readyState = 1;
    this.onopen?.call(this as unknown as EventSource, new Event('open'));
  }
  __triggerMessage(data: string) {
    this.onmessage?.call(
      this as unknown as EventSource,
      new MessageEvent('message', { data }),
    );
  }
  __triggerError() {
    this.onerror?.call(this as unknown as EventSource, new Event('error'));
  }
}

beforeEach(() => {
  instances.length = 0;
  (globalThis as unknown as { EventSource: typeof MockEventSource }).EventSource = MockEventSource;
});

afterEach(() => {
  instances.length = 0;
});

describe('useEventStream', () => {
  it('opens an EventSource on mount and reports connected on open', () => {
    const onEvent = vi.fn();
    const { result } = renderHook(() =>
      useEventStream<{ id: number }>({ url: '/api/events/demo', onEvent }),
    );

    expect(instances).toHaveLength(1);
    expect(instances[0]!.url).toBe('/api/events/demo');
    expect(result.current.connected).toBe(false);

    act(() => {
      instances[0]!.__triggerOpen();
    });
    expect(result.current.connected).toBe(true);
  });

  it('parses messages as JSON and dispatches to onEvent', () => {
    const onEvent = vi.fn();
    renderHook(() =>
      useEventStream<{ id: number }>({ url: '/api/events/demo', onEvent }),
    );

    act(() => {
      instances[0]!.__triggerOpen();
      instances[0]!.__triggerMessage('{"id":7}');
    });

    expect(onEvent).toHaveBeenCalledWith({ id: 7 });
  });

  it('reports parse errors via onError without crashing', () => {
    const onEvent = vi.fn();
    const onError = vi.fn();
    renderHook(() =>
      useEventStream({ url: '/api/events/demo', onEvent, onError }),
    );

    act(() => {
      instances[0]!.__triggerMessage('not-json');
    });

    expect(onEvent).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledTimes(1);
    expect(onError.mock.calls[0]![0]).toBeInstanceOf(Error);
  });

  it('closes the EventSource on unmount (no leak)', () => {
    const onEvent = vi.fn();
    const { unmount } = renderHook(() =>
      useEventStream({ url: '/api/events/demo', onEvent }),
    );
    expect(instances[0]!.__closed).toBe(false);
    unmount();
    expect(instances[0]!.__closed).toBe(true);
  });

  it('disconnect() closes the EventSource imperatively', () => {
    const { result } = renderHook(() =>
      useEventStream({ url: '/api/events/demo', onEvent: vi.fn() }),
    );
    act(() => {
      result.current.disconnect();
    });
    expect(instances[0]!.__closed).toBe(true);
    expect(result.current.connected).toBe(false);
  });

  it('does not connect when enabled=false', () => {
    renderHook(() =>
      useEventStream({ url: '/api/events/demo', onEvent: vi.fn(), enabled: false }),
    );
    expect(instances).toHaveLength(0);
  });

  it('reconnects with exponential backoff after an error', () => {
    vi.useFakeTimers();
    try {
      const onEvent = vi.fn();
      const onError = vi.fn();
      renderHook(() =>
        useEventStream({
          url: '/api/events/demo',
          onEvent,
          onError,
          reconnectDelayMs: 100,
          maxReconnectDelayMs: 1000,
        }),
      );

      // First connect, then error -> schedules reconnect at 100ms.
      act(() => {
        instances[0]!.__triggerOpen();
        instances[0]!.__triggerError();
      });
      expect(onError).toHaveBeenCalledTimes(1);
      expect(instances).toHaveLength(1);

      act(() => {
        vi.advanceTimersByTime(100);
      });
      expect(instances).toHaveLength(2);

      // Second instance errors immediately - backoff doubles to 200ms.
      act(() => {
        instances[1]!.__triggerError();
      });
      act(() => {
        vi.advanceTimersByTime(99); // not enough
      });
      expect(instances).toHaveLength(2);
      act(() => {
        vi.advanceTimersByTime(101); // crosses 200ms threshold
      });
      expect(instances).toHaveLength(3);
    } finally {
      vi.useRealTimers();
    }
  });
});

