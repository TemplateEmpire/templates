/**
 * `useEventStream` — React hook for consuming an SSE endpoint produced by
 * `createSSEResponse`.
 *
 * Behaviour:
 * - Opens an `EventSource` on mount when `enabled !== false`.
 * - Parses `event.data` as JSON and dispatches to `onEvent`.
 * - On `error` event, closes the source and reconnects with exponential
 *   backoff (`reconnectDelayMs` doubling, capped at `maxReconnectDelayMs`).
 *   Backoff resets to the base delay after a successful reconnection.
 * - Cleans up on unmount AND when `enabled` flips false. Failure to clean up
 *   is the documented leak path — these tests verify cleanup explicitly.
 *
 * Non-goals (Phase 4+):
 * - Replay-on-reconnect. Caller must reconcile via a snapshot fetch after
 *   reconnect if it cares about events missed during a backoff window.
 * - Per-user channel scoping. Caller chooses the URL; pass a user-scoped
 *   route (`/api/events/notifications`) for per-user delivery.
 *
 * @module components/events/useEventStream
 */

'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

export interface UseEventStreamOptions<T> {
  /** SSE endpoint URL. Must be on the same origin (or CORS-enabled). */
  url: string;
  /** Called with each parsed event. Errors thrown here are caught and reported via `onError`. */
  onEvent: (event: T) => void;
  /** Called with parse / network errors. Defaults to a noop. */
  onError?: (error: Error) => void;
  /** Subscription toggle. Default `true`. Set `false` to pause/disconnect. */
  enabled?: boolean;
  /** Base reconnect delay (ms). Default `1000`. */
  reconnectDelayMs?: number;
  /** Max reconnect delay (ms). Default `30000`. */
  maxReconnectDelayMs?: number;
}

export interface UseEventStreamResult {
  /** True while the EventSource readyState is OPEN. */
  connected: boolean;
  /** Imperative disconnect — also resets internal reconnect state. */
  disconnect: () => void;
}

const DEFAULT_BASE_DELAY = 1000;
const DEFAULT_MAX_DELAY = 30_000;

export function useEventStream<T>(
  opts: UseEventStreamOptions<T>,
): UseEventStreamResult {
  const {
    url,
    onEvent,
    onError,
    enabled = true,
    reconnectDelayMs = DEFAULT_BASE_DELAY,
    maxReconnectDelayMs = DEFAULT_MAX_DELAY,
  } = opts;

  const [connected, setConnected] = useState(false);

  // Stash callbacks in refs so reconnect logic doesn't churn on every render.
  // Refs are updated inside an effect to satisfy React's "no ref writes in
  // render" rule.
  const onEventRef = useRef(onEvent);
  const onErrorRef = useRef(onError);
  useEffect(() => {
    onEventRef.current = onEvent;
    onErrorRef.current = onError;
  }, [onEvent, onError]);

  const sourceRef = useRef<EventSource | null>(null);
  const reconnectTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const currentDelayRef = useRef<number>(reconnectDelayMs);
  const stoppedRef = useRef<boolean>(false);

  const cleanupSource = useCallback(() => {
    if (sourceRef.current) {
      sourceRef.current.close();
      sourceRef.current = null;
    }
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
      reconnectTimerRef.current = null;
    }
  }, []);

  const disconnect = useCallback(() => {
    stoppedRef.current = true;
    cleanupSource();
    setConnected(false);
  }, [cleanupSource]);

  useEffect(() => {
    // Guard: SSR / non-browser environments lack EventSource.
    if (!enabled || typeof globalThis.EventSource === 'undefined') {
      return;
    }

    stoppedRef.current = false;
    currentDelayRef.current = reconnectDelayMs;

    const scheduleReconnect = () => {
      if (stoppedRef.current) return;
      const delay = Math.min(currentDelayRef.current, maxReconnectDelayMs);
      reconnectTimerRef.current = setTimeout(() => {
        currentDelayRef.current = Math.min(currentDelayRef.current * 2, maxReconnectDelayMs);
        open();
      }, delay);
    };

    const open = () => {
      if (stoppedRef.current) return;

      let es: EventSource;
      try {
        es = new globalThis.EventSource(url);
      } catch (err) {
        onErrorRef.current?.(err instanceof Error ? err : new Error(String(err)));
        scheduleReconnect();
        return;
      }
      sourceRef.current = es;

      es.onopen = () => {
        if (stoppedRef.current) return;
        currentDelayRef.current = reconnectDelayMs; // reset on success
        setConnected(true);
      };

      es.onmessage = (msg: MessageEvent) => {
        try {
          const parsed = JSON.parse(msg.data) as T;
          onEventRef.current(parsed);
        } catch (err) {
          onErrorRef.current?.(
            err instanceof Error ? err : new Error('Failed to parse SSE message'),
          );
        }
      };

      es.onerror = () => {
        if (stoppedRef.current) return;
        setConnected(false);
        cleanupSource();
        onErrorRef.current?.(new Error('EventSource error'));
        scheduleReconnect();
      };
    };

    open();

    return () => {
      stoppedRef.current = true;
      cleanupSource();
    };
  }, [url, enabled, reconnectDelayMs, maxReconnectDelayMs, cleanupSource]);

  return { connected, disconnect };
}
