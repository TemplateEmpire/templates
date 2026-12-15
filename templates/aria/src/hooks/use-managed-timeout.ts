import { useCallback, useEffect, useRef } from "react";

type ManagedTimeoutScheduler = (fn: () => void, ms: number) => void;

/**
 * Schedule setTimeout callbacks that auto-cancel on unmount.
 *
 * Use when a component sets state from a delayed callback. Without
 * cancellation, navigating away before the timer fires triggers React's
 * "update on unmounted component" warning.
 *
 * Returns a `schedule(fn, ms)` function. Each call clears any prior
 * pending timer in this hook, mirroring the simple "single in-flight
 * timer per concern" pattern these UI demos need.
 */
export function useManagedTimeout(): ManagedTimeoutScheduler {
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  return useCallback((fn: () => void, ms: number) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      fn();
    }, ms);
  }, []);
}
