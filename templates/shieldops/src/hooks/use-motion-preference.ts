"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "te-motion-preference";
const MOBILE_BREAKPOINT = 768;

function getSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  if (window.innerWidth < MOBILE_BREAKPOINT) return false;
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored !== null) return stored === "enabled";
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getServerSnapshot(): boolean {
  return true;
}

function subscribe(callback: () => void): () => void {
  const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
  mql.addEventListener("change", callback);
  window.addEventListener("storage", callback);
  window.addEventListener("te-motion-change", callback);
  window.addEventListener("resize", callback);
  return () => {
    mql.removeEventListener("change", callback);
    window.removeEventListener("storage", callback);
    window.removeEventListener("te-motion-change", callback);
    window.removeEventListener("resize", callback);
  };
}

export function useMotionPreference(): {
  readonly motionEnabled: boolean;
  readonly setMotionEnabled: (enabled: boolean) => void;
} {
  const motionEnabled = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setMotionEnabled = useCallback((enabled: boolean) => {
    localStorage.setItem(STORAGE_KEY, enabled ? "enabled" : "disabled");
    document.documentElement.setAttribute(
      "data-reduce-motion",
      enabled ? "false" : "true",
    );
    window.dispatchEvent(new CustomEvent("te-motion-change"));
  }, []);

  return { motionEnabled, setMotionEnabled } as const;
}

/** Synchronous check — safe in useGSAP/useLayoutEffect callbacks */
export function isMotionEnabled(): boolean {
  if (typeof window === "undefined") return true;
  if (window.innerWidth < MOBILE_BREAKPOINT) return false;
  const attr = document.documentElement.getAttribute("data-reduce-motion");
  if (attr !== null) return attr !== "true";
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
