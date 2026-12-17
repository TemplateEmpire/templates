"use client";

import Lenis from "lenis";
import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from "react";
import { MotionConfig } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (t: Theme) => void;
  /** Toggle dark/light with optional View Transition clip-path reveal */
  toggleTheme: (e?: React.MouseEvent) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  resolvedTheme: "dark",
  setTheme: () => {},
  toggleTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

const STORAGE_KEY = "tlu-theme";

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getStoredTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  return (localStorage.getItem(STORAGE_KEY) as Theme) ?? "dark";
}

function resolveTheme(t: Theme): ResolvedTheme {
  return t === "system" ? getSystemTheme() : t;
}

function applyTheme(r: ResolvedTheme): void {
  const root = document.documentElement;
  const toRemove = r === "dark" ? "light" : "dark";
  if (root.classList.contains(toRemove) || !root.classList.contains(r)) {
    root.classList.remove(toRemove);
    root.classList.add(r);
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ theme: Theme; resolvedTheme: ResolvedTheme }>({
    theme: "dark",
    resolvedTheme: "dark",
  });

  useEffect(() => {
    const stored = getStoredTheme();
    const resolved = resolveTheme(stored);
    applyTheme(resolved);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setState({ theme: stored, resolvedTheme: resolved });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      if (state.theme === "system") {
        const resolved = getSystemTheme();
        applyTheme(resolved);
        setState(prev => ({ ...prev, resolvedTheme: resolved }));
      }
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [state.theme]);

  const setTheme = useCallback((newTheme: Theme) => {
    localStorage.setItem(STORAGE_KEY, newTheme);
    const resolved = resolveTheme(newTheme);
    applyTheme(resolved);
    setState({ theme: newTheme, resolvedTheme: resolved });
  }, []);

  const toggleTheme = useCallback((e?: React.MouseEvent) => {
    const next: ResolvedTheme = state.resolvedTheme === "dark" ? "light" : "dark";

    const supportsVT = typeof document !== "undefined"
      && "startViewTransition" in document
      && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (supportsVT && e) {
      const x = e.clientX;
      const y = e.clientY;
      document.documentElement.style.setProperty("--vt-x", `${x}px`);
      document.documentElement.style.setProperty("--vt-y", `${y}px`);

      (document as Document & { startViewTransition: (cb: () => void) => void }).startViewTransition(() => {
        localStorage.setItem(STORAGE_KEY, next);
        applyTheme(next);
        setState({ theme: next, resolvedTheme: next });
      });
    } else {
      localStorage.setItem(STORAGE_KEY, next);
      applyTheme(next);
      setState({ theme: next, resolvedTheme: next });
    }
  }, [state.resolvedTheme]);

  const ctx = useMemo(() => ({ ...state, setTheme, toggleTheme }), [state, setTheme, toggleTheme]);

  return <ThemeContext.Provider value={ctx}>{children}</ThemeContext.Provider>;
}

export function ThemeScript() {
  // Ember is dark-mode-default per the deep-research synthesis (the single
  // biggest visual lever vs HubSpot/Mailchimp/Klaviyo who all ship light-
  // default). Stored 'system' falls back to OS preference.
  const script = `(function(){var s=localStorage.getItem('tlu-theme')||'dark';var r=s==='system'?(window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):s;document.documentElement.classList.remove('light','dark');document.documentElement.classList.add(r);})();`;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

function LenisProvider() {
  // Gate Lenis on prefers-reduced-motion: reduce. CSS `scroll-behavior: auto`
  // does NOT stop Lenis (it owns its own rAF loop + wheel/touch listeners),
  // so we must skip `new Lenis()` entirely when the user opts out.
  const prefersReduced = useReducedMotion();
  useEffect(() => {
    if (prefersReduced) return;
    // `anchors` makes Lenis handle in-page #hash links (e.g. the pricing rail's
    // "Read the FAQ" → #faq) with a -80px offset so the target lands below the
    // fixed h-16 navbar, not behind it (WCAG 2.4.11). The CSS scroll-padding-top
    // in globals.css covers the native/reduced-motion path where Lenis is off.
    // In demo builds the TE banner sits above the navbar, so widen the offset
    // by its 48px height to keep targets clear of it too.
    const lenis = new Lenis({ autoRaf: true, anchors: { offset: -80 } });
    return () => lenis.destroy();
  }, [prefersReduced]);
  return null;
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <LenisProvider />
      <ThemeProvider>{children}</ThemeProvider>
    </MotionConfig>
  );
}
