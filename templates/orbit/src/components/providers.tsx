"use client";

import Lenis from "lenis";
import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

/* ─── Theme types ──────────────────────────────────────────────────────────── */
export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (t: Theme, e?: React.MouseEvent) => void;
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

const STORAGE_KEY = "orbit-theme";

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

/* ─── Theme Provider ───────────────────────────────────────────────────────── */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mounted, setMounted] = useState(false);
  const [state, setState] = useState<{ theme: Theme; resolvedTheme: ResolvedTheme }>({
    theme: "dark",
    resolvedTheme: "dark",
  });

  useEffect(() => {
    const stored = getStoredTheme();
    const resolved = resolveTheme(stored);
    applyTheme(resolved);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe one-time theme reconciliation on mount
    setState({ theme: stored, resolvedTheme: resolved });
    setMounted(true);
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

  const setTheme = useCallback((newTheme: Theme, clickEvent?: React.MouseEvent) => {
    localStorage.setItem(STORAGE_KEY, newTheme);
    const resolved = resolveTheme(newTheme);

    const shouldTransition =
      typeof document !== "undefined" &&
      "startViewTransition" in document &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (shouldTransition && clickEvent) {
      const x = clickEvent.clientX;
      const y = clickEvent.clientY;
      const endRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );

      const transition = (document as unknown as Record<string, unknown>).startViewTransition as
        (() => { ready: Promise<void> }) | undefined;

      if (transition) {
        const vt = transition.call(document);
        vt.ready.then(() => {
          const frames = [
            { clipPath: `circle(0px at ${x}px ${y}px)`, filter: "blur(6px)" },
            { clipPath: `circle(${endRadius * 0.5}px at ${x}px ${y}px)`, filter: "blur(2px)" },
            { clipPath: `circle(${endRadius * 1.5}px at ${x}px ${y}px)`, filter: "blur(0px)" },
          ];
          document.documentElement.animate(frames, {
            duration: 1200,
            easing: "cubic-bezier(0.22, 1, 0.36, 1)",
            pseudoElement: "::view-transition-new(root)",
          });
        });
      }

      applyTheme(resolved);
    } else {
      applyTheme(resolved);
    }

    setState({ theme: newTheme, resolvedTheme: resolved });
  }, []);

  const toggleTheme = useCallback((e?: React.MouseEvent) => {
    const next: ResolvedTheme = state.resolvedTheme === "dark" ? "light" : "dark";
    setTheme(next, e);
  }, [state.resolvedTheme, setTheme]);

  const ctx = useMemo(() => ({
    ...state, setTheme, toggleTheme, mounted,
  }), [state, setTheme, toggleTheme, mounted]);

  return <ThemeContext.Provider value={ctx}>{children}</ThemeContext.Provider>;
}

/* ─── FOUC prevention script ───────────────────────────────────────────────── */
export function ThemeScript() {
  const script = `(function(){try{var s=localStorage.getItem('orbit-theme')||'dark';var r=s==='system'?(window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):s;document.documentElement.classList.add(r);}catch(e){document.documentElement.classList.add('dark');}})();`;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

/* ─── Root Providers ───────────────────────────────────────────────────────── */
export function Providers({ children }: { children: ReactNode }) {
  // Gate Lenis on prefers-reduced-motion: reduce. CSS `scroll-behavior: auto`
  // does NOT stop Lenis (it owns its own rAF loop + wheel/touch listeners),
  // so we must skip `new Lenis()` entirely when the user opts out.
  const prefersReduced = useReducedMotion();
  useEffect(() => {
    if (prefersReduced) return;
    const lenis = new Lenis({ autoRaf: true });
    return () => lenis.destroy();
  }, [prefersReduced]);

  return (
    <ThemeProvider>{children}</ThemeProvider>
  );
}
