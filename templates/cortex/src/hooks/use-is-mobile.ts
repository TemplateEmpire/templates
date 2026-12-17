"use client";

import { useEffect, useState } from "react";

const MOBILE_BREAKPOINT = 768;

// Module-level singleton: one MediaQueryList + one resize listener feeds
// every `useIsMobile()` call. Avoids creating N MediaQueryList objects and
// N event listeners when the hook is used in N components (the prior
// implementation re-created both on every effect run).
//
// Lifecycle: listeners attach on the first subscribe and detach when the
// last subscriber unmounts. This keeps long-lived SPAs clean across route
// changes and avoids HMR listener accumulation in development.

// Legacy WebKit (Safari < 14) doesn't expose addEventListener on
// MediaQueryList — it only has the deprecated addListener/removeListener
// pair. browserslist targets "last 2 Safari" (covered modern), but kits
// ship to developers serving wider audiences, so feature-detect.
type LegacyMQL = MediaQueryList & {
  addListener?: (listener: () => void) => void;
  removeListener?: (listener: () => void) => void;
};

let coarsePointerMQL: MediaQueryList | null = null;
let lastValue = false;
let initialized = false;
let updateHandler: (() => void) | null = null;
const subscribers = new Set<(value: boolean) => void>();

function compute(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.innerWidth < MOBILE_BREAKPOINT ||
    (coarsePointerMQL?.matches ?? false)
  );
}

function ensureInitialized(): void {
  if (initialized || typeof window === "undefined") return;
  coarsePointerMQL = window.matchMedia("(pointer: coarse)");
  lastValue = compute();
  updateHandler = () => {
    const next = compute();
    if (next !== lastValue) {
      lastValue = next;
      subscribers.forEach((fn) => fn(next));
    }
  };
  window.addEventListener("resize", updateHandler, { passive: true });
  const mql = coarsePointerMQL as LegacyMQL;
  if (typeof mql.addEventListener === "function") {
    mql.addEventListener("change", updateHandler);
  } else if (typeof mql.addListener === "function") {
    mql.addListener(updateHandler);
  }
  initialized = true;
}

function tearDown(): void {
  if (!initialized || !updateHandler || typeof window === "undefined") return;
  window.removeEventListener("resize", updateHandler);
  if (coarsePointerMQL) {
    const mql = coarsePointerMQL as LegacyMQL;
    if (typeof mql.removeEventListener === "function") {
      mql.removeEventListener("change", updateHandler);
    } else if (typeof mql.removeListener === "function") {
      mql.removeListener(updateHandler);
    }
  }
  coarsePointerMQL = null;
  updateHandler = null;
  initialized = false;
}

/**
 * Returns true on mobile viewports (< 768px) or coarse pointer devices.
 * SSR-safe: returns false during server render, resolves on mount.
 *
 * Backed by a module-level singleton — a single resize + matchMedia
 * `change` listener feeds every consumer. Each hook instance subscribes
 * via a Set entry rather than attaching its own listeners. When the
 * last subscriber unmounts, the global listeners are torn down.
 */
export function useIsMobile(): boolean {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    ensureInitialized();
    // Subscribe FIRST so any change event firing between this line and
    // the sync below still routes to this subscriber. The functional
    // updater reads `lastValue` at apply time, so we capture the latest.
    subscribers.add(setIsMobile);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: one-shot post-mount sync of the SSR-safe `false` default to the real value; subscribing keeps subsequent updates push-based, not effect-driven
    setIsMobile(() => lastValue);
    return () => {
      subscribers.delete(setIsMobile);
      if (subscribers.size === 0) tearDown();
    };
  }, []);

  return isMobile;
}

/**
 * Static client-side check for the current viewport.
 *
 * Note: this lives in a `"use client"` module — it CANNOT be called from
 * a Server Component for true server-side branching. Use it inside
 * client components for one-shot pre-mount decisions (e.g. lazy-import
 * gating). For reactive updates use `useIsMobile()` instead.
 */
export function getIsMobileSSR(): boolean {
  if (typeof window === "undefined") return false;
  return (
    window.innerWidth < MOBILE_BREAKPOINT ||
    window.matchMedia("(pointer: coarse)").matches
  );
}
