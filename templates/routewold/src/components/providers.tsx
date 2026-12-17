"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import { useMotionSafe } from "@/lib/motion";

/* ── Theme Context ──────────────────────────────────────────────────────── */

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (e?: React.MouseEvent) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  toggleTheme: () => undefined,
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

const STORAGE_KEY = "routewold-theme";

function applyTheme(next: Theme) {
  const root = document.documentElement;
  root.classList.toggle("light", next === "light");
  root.classList.toggle("dark", next === "dark");
}

function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");

  /* Hydrate from localStorage */
  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY) as Theme | null;
    const resolved = stored ?? "dark";
    applyTheme(resolved);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(resolved);
  }, []);

  const toggleTheme = useCallback((e?: React.MouseEvent) => {
    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const vt = (document as Document & { startViewTransition?: (cb: () => void) => void })
      .startViewTransition;

    const apply = () => {
      setTheme((prev) => {
        const next: Theme = prev === "light" ? "dark" : "light";
        localStorage.setItem(STORAGE_KEY, next);
        applyTheme(next);
        return next;
      });
    };

    if (!prefersReduced && vt && e) {
      const x = e.clientX;
      const y = e.clientY;
      document.documentElement.style.setProperty("--vt-x", `${x}px`);
      document.documentElement.style.setProperty("--vt-y", `${y}px`);
      vt.call(document, apply);
    } else {
      apply();
    }
  }, []);

  const ctx = useMemo(
    () => ({ theme, toggleTheme }),
    [theme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={ctx}>{children}</ThemeContext.Provider>
  );
}

/* ── FOUC-prevention script (injected into <head>) ─────────────────────── */

export function ThemeScript() {
  const script = `(function(){try{var t=localStorage.getItem('${STORAGE_KEY}')||'dark';document.documentElement.classList.add(t)}catch(e){}})()`;
  return <script dangerouslySetInnerHTML={{ __html: script }} suppressHydrationWarning />;
}

/* ── Root Providers ─────────────────────────────────────────────────────── */

export function Providers({ children }: { children: ReactNode }) {
  const motionSafe = useMotionSafe();

  useEffect(() => {
    if (!motionSafe) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    });

    let raf: number;
    function loop(time: number) {
      lenis.raf(time);
      raf = requestAnimationFrame(loop);
    }
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, [motionSafe]);

  return <ThemeProvider>{children}</ThemeProvider>;
}
