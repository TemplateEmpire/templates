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

export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (t: Theme, clickEvent?: { clientX: number; clientY: number }) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  resolvedTheme: "dark",
  setTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

const STORAGE_KEY = "cortex-theme";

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

function ThemeProvider({ children }: { children: ReactNode }) {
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

  const setTheme = useCallback((newTheme: Theme, clickEvent?: { clientX: number; clientY: number }) => {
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
            { clipPath: `circle(0px at ${x}px ${y}px)`, filter: "blur(4px)" },
            { clipPath: `circle(${endRadius}px at ${x}px ${y}px)`, filter: "blur(0px)" },
          ];
          document.documentElement.animate(frames, {
            duration: 450,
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

  const ctx = useMemo(() => ({ ...state, setTheme }), [state, setTheme]);

  return <ThemeContext.Provider value={ctx}>{children}</ThemeContext.Provider>;
}

export function ThemeScript() {
  const script = `(function(){try{var s=localStorage.getItem('cortex-theme')||'dark';var r=s==='system'?(window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):s;document.documentElement.classList.add(r);}catch(e){document.documentElement.classList.add('dark');}})();`;
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

export function Providers({ children }: { children: ReactNode }) {
  const motionSafe = useMotionSafe();
  const rafIdRef = useRef(0);

  useEffect(() => {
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

  // MotionConfig moved out of the root layout. Most marketing section
  // entries are now CSS-keyframe driven (see `.animate-*` utility classes
  // in globals.css). A handful of marketing surfaces still use raw
  // `motion.*` for interactive UI (navbar mobile menu, pricing FAQ
  // accordion, site-shell route transitions) — those gate animations via
  // the `useReducedMotion()` hook directly, so they don't require an
  // ancestor `<MotionConfig>`.
  //
  // The dashboard and four auth routes (login, register, forgot-password,
  // two-factor) still rely on `MotionConfig`-supplied defaults, so each
  // gets its own `<MotionScope>` wrapper (hardcoded
  // `reducedMotion="user"`) at the route-layout level — see
  // `src/components/layout/motion-scope.tsx`. Routes outside those
  // wrappers (legal, contact, blog, integrations, etc.) ship zero Motion
  // runtime in their initial bundle.
  return <ThemeProvider>{children}</ThemeProvider>;
}
