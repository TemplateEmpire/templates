"use client";

import Lenis from "lenis";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ScrollTrigger } from "@/lib/gsap";
import { useMotionSafe } from "@/lib/motion";

/* ─── Theme Types ──────────────────────────────────────────────── */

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
  theme: "light",
  resolvedTheme: "light",
  setTheme: () => {},
  toggleTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

/* ─── Helpers ──────────────────────────────────────────────────── */

const STORAGE_KEY = "ascend-theme";

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches
    ? "dark"
    : "light";
}

function getStoredTheme(): Theme {
  if (typeof window === "undefined") return "light";
  return (localStorage.getItem(STORAGE_KEY) as Theme) ?? "light";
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

/* ─── ThemeProvider ────────────────────────────────────────────── */

function ThemeProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{
    theme: Theme;
    resolvedTheme: ResolvedTheme;
  }>({
    theme: "light",
    resolvedTheme: "light",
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
        setState((prev) => ({ ...prev, resolvedTheme: resolved }));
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

  const toggleTheme = useCallback(
    (e?: React.MouseEvent) => {
      const next: ResolvedTheme =
        state.resolvedTheme === "dark" ? "light" : "dark";

      const shouldTransition =
        typeof document !== "undefined" &&
        "startViewTransition" in document &&
        !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

      if (shouldTransition && e) {
        const x = e.clientX;
        const y = e.clientY;
        const endRadius = Math.hypot(
          Math.max(x, window.innerWidth - x),
          Math.max(y, window.innerHeight - y),
        );

        const transition = (
          document as unknown as Record<string, unknown>
        ).startViewTransition as
          | (() => { ready: Promise<void> })
          | undefined;

        if (transition) {
          const vt = transition.call(document);
          vt.ready.then(() => {
            document.documentElement.animate(
              [
                {
                  clipPath: `circle(0px at ${x}px ${y}px)`,
                  filter: "blur(4px)",
                },
                {
                  clipPath: `circle(${endRadius}px at ${x}px ${y}px)`,
                  filter: "blur(0px)",
                },
              ],
              {
                duration: 450,
                easing: "cubic-bezier(0.22, 1, 0.36, 1)",
                pseudoElement: "::view-transition-new(root)",
              },
            );
          });
        }

        localStorage.setItem(STORAGE_KEY, next);
        applyTheme(next);
      } else {
        localStorage.setItem(STORAGE_KEY, next);
        applyTheme(next);
      }

      setState({ theme: next, resolvedTheme: next });
    },
    [state.resolvedTheme],
  );

  const ctx = useMemo(
    () => ({ ...state, setTheme, toggleTheme }),
    [state, setTheme, toggleTheme],
  );

  return <ThemeContext.Provider value={ctx}>{children}</ThemeContext.Provider>;
}

/* ─── FOUC Script ──────────────────────────────────────────────── */

export function ThemeScript() {
  const script = `(function(){try{var s=localStorage.getItem('ascend-theme')||'light';var r=s==='system'?(window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):s;document.documentElement.classList.add(r);}catch(e){document.documentElement.classList.add('light');}})();`;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

/* ─── Root Providers ───────────────────────────────────────────── */

export function Providers({ children }: { children: ReactNode }) {
  const motionSafe = useMotionSafe();
  const rafIdRef = useRef(0);

  useEffect(() => {
    // Smooth scroll is a motion effect — suppress for reduced-motion users.
    if (!motionSafe) return;

    const lenis = new Lenis();
    lenis.on("scroll", ScrollTrigger.update);

    function raf(time: number) {
      lenis.raf(time);
      rafIdRef.current = requestAnimationFrame(raf);
    }
    rafIdRef.current = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafIdRef.current);
      lenis.destroy();
    };
  }, [motionSafe]);

  // MotionConfig moved out of the root layout. Marketing surface migrated to
  // CSS keyframes (see `.animate-*` utility classes in globals.css); only the
  // dashboard still uses raw `motion.*` (DashboardShell + DashboardNav), so it
  // gets its own `<MotionScope>` wrapper (hardcoded `reducedMotion="user"`) at
  // the dashboard route-layout level — see
  // `src/components/layout/motion-scope.tsx`.
  //
  // Note: `<CursorGlow />` is mounted in the root layout and imports
  // `useMotionSafe` from `@/lib/motion`, which pulls `useReducedMotion` from
  // `motion/react`. That means a small Motion runtime fragment still rides
  // along on every route's initial bundle (legal, marketing, portal, auth).
  // It's intentional — the ambient cursor glow is a brand-level effect — but
  // these routes are not strictly Motion-free at the bundle level.
  return <ThemeProvider>{children}</ThemeProvider>;
}
