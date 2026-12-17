"use client";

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
import Lenis from "lenis";
import { useMotionSafe } from "@/lib/motion";

/* ── Theme types ─────────────────────────────────────────────────── */
type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (e?: React.MouseEvent) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  toggleTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

/* ── Helpers ──────────────────────────────────────────────────────── */
const STORAGE_KEY = "crewholt-theme";

function applyTheme(next: Theme): void {
  const root = document.documentElement;
  root.classList.toggle("dark", next === "dark");
  root.classList.toggle("light", next === "light");
}

/* ── ThemeProvider ────────────────────────────────────────────────── */
function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");

  /* Hydrate from localStorage */
  useEffect(() => {
    const stored = (localStorage.getItem(STORAGE_KEY) as Theme | null) ?? "light";
    applyTheme(stored);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setTheme(stored);
  }, []);

  const toggleTheme = useCallback((e?: React.MouseEvent) => {
    const prefersReduced =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const supportsVT =
      typeof document.startViewTransition === "function";

    const apply = () => {
      setTheme((prev) => {
        const next: Theme = prev === "light" ? "dark" : "light";
        localStorage.setItem(STORAGE_KEY, next);
        applyTheme(next);
        return next;
      });
    };

    if (!prefersReduced && supportsVT && e) {
      const x = e.clientX;
      const y = e.clientY;
      document.documentElement.style.setProperty("--vt-x", `${x}px`);
      document.documentElement.style.setProperty("--vt-y", `${y}px`);
      document.startViewTransition(apply);
    } else {
      apply();
    }
  }, []);

  const ctx = useMemo(() => ({ theme, toggleTheme }), [theme, toggleTheme]);

  return <ThemeContext.Provider value={ctx}>{children}</ThemeContext.Provider>;
}

/* ── ThemeScript — prevents FOUC ─────────────────────────────────── */
export function ThemeScript({ defaultTheme = "light" }: { defaultTheme?: Theme }) {
  const script = `(function(){try{var t=localStorage.getItem("crewholt-theme")||"${defaultTheme}";document.documentElement.classList.add(t)}catch(e){document.documentElement.classList.add("${defaultTheme}")}})()`;
  return <script dangerouslySetInnerHTML={{ __html: script }} suppressHydrationWarning />;
}

/* ── Root Providers ──────────────────────────────────────────────── */
export function Providers({ children }: { children: ReactNode }) {
  const motionSafe = useMotionSafe();
  const rafIdRef = useRef(0);

  useEffect(() => {
    if (!motionSafe) return;

    const lenis = new Lenis();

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

  // `MotionConfig reducedMotion="user"` moved out of the root in favour of
  // scoped `<MotionScope>` wrappers (see `src/components/layout/motion-scope.tsx`).
  // It now lives at:
  //   • `src/components/layout/site-shell.tsx` — covers marketing pages
  //     (Navbar's AnimatePresence mobile menu, PageTransition, SocialProof
  //     carousel).
  //   • `src/app/dashboard/layout.tsx` — covers DashboardShell, DashboardNav.
  //
  // The marketing surface and dashboard are the only routes that mount
  // `MotionConfig` + raw `motion.*` / `AnimatePresence`. Auth (login /
  // register / forgot-password) and legal pages no longer mount any of
  // those — the heavy Motion runtime (Motion's animation engine,
  // `MotionConfig` context, `AnimatePresence` reconciler) stays out of
  // their initial bundles.
  //
  // Note: the root layout still pulls in a tiny slice of `motion/react`
  // via `CursorGlow` → `useMotionSafe` → `useReducedMotion` (a pure hook
  // that reads `prefers-reduced-motion` and ships negligible runtime).
  // The bundle saving comes from removing `MotionConfig`, `motion.*` and
  // `AnimatePresence` from those routes, not from removing the hook.
  //
  // Hooks that call `useReducedMotion()` directly (Counter, CursorGlow,
  // CardHighlighter, useTilt, useMagnetic) remain reduced-motion safe
  // without a parent MotionConfig — the hook reads the OS media query when
  // no MotionConfig is in the tree.
  return <ThemeProvider>{children}</ThemeProvider>;
}
