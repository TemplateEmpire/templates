"use client";

import { useCallback } from "react";
import { isMotionEnabled } from "@/hooks/use-motion-preference";

type ViewTransitionTrigger = (e: React.MouseEvent, callback: () => void) => void;

/**
 * Reusable hook for View Transitions API theme toggle.
 * Sets --vt-x/--vt-y from click coordinates, triggers circular clip-path reveal.
 * Falls back to immediate callback execution if API unavailable or motion reduced.
 */
export function useViewTransition(): ViewTransitionTrigger {
  return useCallback((e: React.MouseEvent, callback: () => void) => {
    const vt = (document as Document & { startViewTransition?: (cb: () => void) => void })
      .startViewTransition;

    if (!vt || !isMotionEnabled()) {
      callback();
      return;
    }

    document.documentElement.style.setProperty("--vt-x", `${e.clientX}px`);
    document.documentElement.style.setProperty("--vt-y", `${e.clientY}px`);
    vt.call(document, callback);
  }, []);
}
