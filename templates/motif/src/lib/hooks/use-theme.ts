"use client";

import { useState, useEffect, useCallback } from "react";

const STORAGE_KEY = "motif-theme";

export type Theme = "dark" | "light";

/*
 * Theme hook with localStorage persistence and FOUC prevention.
 *
 * Dark is the default. The <html> class is set via an inline blocking script
 * in layout.tsx to prevent flash.
 *
 * When the View Transitions API is available and the user hasn't opted into
 * reduced motion, the swap is wrapped in `document.startViewTransition()` —
 * that drives the centre-fanning circle + blur pulse keyframes in
 * globals.css.
 */
export function useTheme() {
  const [theme, setThemeState] = useState<Theme>("dark");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Theme | null;
    const resolved = stored === "light" ? "light" : "dark";
    setThemeState(resolved);
    document.documentElement.classList.toggle("light", resolved === "light");
    setMounted(true);
  }, []);

  const applyTheme = useCallback((next: Theme) => {
    setThemeState(next);
    localStorage.setItem(STORAGE_KEY, next);
    document.documentElement.classList.toggle("light", next === "light");
  }, []);

  const toggle = useCallback(() => {
    const next: Theme = theme === "dark" ? "light" : "dark";
    const root = document.documentElement;
    const prefersReduced = globalThis.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const supportsVT =
      typeof document !== "undefined" &&
      typeof (document as Document & {
        startViewTransition?: (cb: () => void) => ViewTransition;
      }).startViewTransition === "function";

    if (!supportsVT || prefersReduced) {
      applyTheme(next);
      return;
    }

    root.dataset.themeTransition = "true";
    const transition = (
      document as Document & {
        startViewTransition: (cb: () => void) => ViewTransition;
      }
    ).startViewTransition(() => applyTheme(next));

    transition.finished.finally(() => {
      delete root.dataset.themeTransition;
    });
  }, [theme, applyTheme]);

  return { theme, setTheme: applyTheme, toggle, mounted } as const;
}

/*
 * Minimal typing for the View Transitions API. Remove once @types/web picks
 * up the official definitions in this project's TS version.
 */
interface ViewTransition {
  readonly finished: Promise<void>;
  readonly ready: Promise<void>;
  readonly updateCallbackDone: Promise<void>;
  skipTransition(): void;
}
