"use client";

import { useCallback } from "react";

/**
 * Reusable hook for View Transitions API theme toggle.
 * Sets --vt-x/--vt-y from click coordinates, triggers circular clip-path reveal.
 * Falls back to immediate callback execution if API unavailable or motion reduced.
 */
export function useViewTransition() {
  return useCallback((e: React.MouseEvent, callback: () => void) => {
    const vt = (document as Document & { startViewTransition?: (cb: () => void) => void })
      .startViewTransition;

    if (!vt || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      callback();
      return;
    }

    document.documentElement.style.setProperty("--vt-x", `${e.clientX}px`);
    document.documentElement.style.setProperty("--vt-y", `${e.clientY}px`);
    vt.call(document, callback);
  }, []);
}
