"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "te-motion-preference";
const MOBILE_BREAKPOINT = 768;

interface MotionPreferenceResult {
  motionEnabled: boolean;
  setMotionEnabled: (enabled: boolean) => void;
}

function systemRequestsReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function getSnapshot(): boolean {
  if (typeof window === "undefined") return true;
  if (window.innerWidth < MOBILE_BREAKPOINT) return false;
  if (systemRequestsReducedMotion()) return false;
  const root = document.documentElement;
  const forced = window.getComputedStyle(root)
    .getPropertyValue("--force-reduce-motion")
    .trim()
    .toLowerCase();
  if (forced === "true" || forced === "1" || forced === "reduce") return false;
  const attr = root.getAttribute("data-reduce-motion");
  if (attr !== null) return attr !== "true";
  let stored: string | null = null;
  try {
    stored = localStorage.getItem(STORAGE_KEY);
  } catch {
    stored = null;
  }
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

export function useMotionPreference(): MotionPreferenceResult {
  const motionEnabled = useSyncExternalStore(
    subscribe,
    getSnapshot,
    getServerSnapshot,
  );

  const setMotionEnabled = useCallback((enabled: boolean) => {
    const canEnableMotion = enabled && !systemRequestsReducedMotion();
    try {
      localStorage.setItem(STORAGE_KEY, canEnableMotion ? "enabled" : "disabled");
    } catch {
      // Storage may be unavailable in privacy-restricted contexts.
    }
    document.documentElement.setAttribute(
      "data-reduce-motion",
      canEnableMotion ? "false" : "true",
    );
    window.dispatchEvent(new CustomEvent("te-motion-change"));
  }, []);

  return { motionEnabled, setMotionEnabled };
}

/** Synchronous check, safe in useGSAP/useLayoutEffect callbacks */
export function isMotionEnabled(): boolean {
  if (typeof window === "undefined") return true;
  if (window.innerWidth < MOBILE_BREAKPOINT) return false;
  if (systemRequestsReducedMotion()) return false;
  const forced = window.getComputedStyle(document.documentElement)
    .getPropertyValue("--force-reduce-motion")
    .trim()
    .toLowerCase();
  if (forced === "true" || forced === "1" || forced === "reduce") return false;
  const attr = document.documentElement.getAttribute("data-reduce-motion");
  if (attr !== null) return attr !== "true";
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
