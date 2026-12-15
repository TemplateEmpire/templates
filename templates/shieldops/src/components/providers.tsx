"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

import { LenisProvider } from "@/components/providers/lenis-provider";

// ---------------------------------------------------------------------------
// Theme Types
export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
  toggleTheme: (e?: React.MouseEvent<HTMLButtonElement>) => void;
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

// ---------------------------------------------------------------------------
// Theme Utilities
// ---------------------------------------------------------------------------

const STORAGE_KEY = "te-theme";

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getStoredTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  try {
    return (localStorage.getItem(STORAGE_KEY) as Theme) ?? "dark";
  } catch {
    // localStorage unavailable (Safari private/lockdown, disabled cookies) —
    // fall back to the default theme rather than throwing during render.
    return "dark";
  }
}

function resolveTheme(theme: Theme): ResolvedTheme {
  return theme === "system" ? getSystemTheme() : theme;
}

function applyTheme(resolved: ResolvedTheme): void {
  const root = document.documentElement;
  const toRemove = resolved === "dark" ? "light" : "dark";
  // Only mutate classList if a change is actually needed — avoids a
  // spurious style-recalc / repaint that would push LCP past FCP.
  if (root.classList.contains(toRemove) || !root.classList.contains(resolved)) {
    root.classList.remove(toRemove);
    root.classList.add(resolved);
  }
}

// ---------------------------------------------------------------------------
// ThemeProvider
// ---------------------------------------------------------------------------

export function ThemeProvider({ children }: { children: ReactNode }) {
  // SSR-safe defaults — ThemeScript applies the correct class before hydration.
  const [{ theme, resolvedTheme }, setThemeState] = useState<{
    theme: Theme;
    resolvedTheme: ResolvedTheme;
  }>({
    theme: "dark",
    resolvedTheme: "dark",
  });

  useEffect(() => {
    const stored = getStoredTheme();
    const resolved = resolveTheme(stored);
    applyTheme(resolved);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe hydration sync
    setThemeState({ theme: stored, resolvedTheme: resolved });
  }, []);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => {
      if (theme === "system") {
        const resolved = getSystemTheme();
        applyTheme(resolved);
        setThemeState((prev) => ({ ...prev, resolvedTheme: resolved }));
      }
    };
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, [theme]);

  const setTheme = useCallback((newTheme: Theme) => {
    try {
      localStorage.setItem(STORAGE_KEY, newTheme);
    } catch {
      // localStorage unavailable (Safari private/lockdown, quota) — apply the
      // theme for this session anyway; it just won't persist across reloads.
    }
    const resolved = resolveTheme(newTheme);
    applyTheme(resolved);
    setThemeState({ theme: newTheme, resolvedTheme: resolved });
  }, []);

  const toggleTheme = useCallback((e?: React.MouseEvent<HTMLButtonElement>) => {
    const next: Theme = resolvedTheme === "dark" ? "light" : "dark";
    const prefersReduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    if (!prefersReduced && e && document.startViewTransition) {
      document.documentElement.style.setProperty("--vt-x", `${e.clientX}px`);
      document.documentElement.style.setProperty("--vt-y", `${e.clientY}px`);
      document.startViewTransition(() => setTheme(next));
    } else {
      setTheme(next);
    }
  }, [resolvedTheme, setTheme]);

  return (
    <ThemeContext.Provider value={{ theme, resolvedTheme, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

// ---------------------------------------------------------------------------
// ThemeScript — prevents Flash of Unstyled Content (FOUC)
// Runs before React hydration. Static string — no user input — XSS-safe.
// ---------------------------------------------------------------------------

const THEME_SCRIPT = `(function(){try{var t=localStorage.getItem("te-theme")||"dark";var r=t;if(t==="system"){r=window.matchMedia("(prefers-color-scheme:dark)").matches?"dark":"light"}document.documentElement.classList.remove("light","dark");document.documentElement.classList.add(r)}catch(e){document.documentElement.classList.add("dark")}})();`;
export function ThemeScript() {
  return <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />;
}

// ---------------------------------------------------------------------------
// Providers — compose all context providers here
// ---------------------------------------------------------------------------

// MotionConfig moved out of the root layout. The marketing surface has
// been migrated to CSS keyframes (see `.animate-*` utility classes in
// globals.css); the dashboard sub-tree (`/dashboard/**`) still uses raw
// `motion.*` (layoutId, AnimatePresence, whileInView), so it gets its
// own `<MotionScope>` wrapper (hardcoded `reducedMotion="user"`) at
// `src/app/dashboard/layout.tsx` — see
// `src/components/layout/motion-scope.tsx`.
//
// Other marketing motion users handle reduced-motion themselves:
//   - `src/components/sections/hero.tsx` — `useReducedMotion()`
//   - `src/app/pricing/page.tsx` — `useReducedMotion()` gates the layoutId
//   - `src/lib/gsap-toolkit/page-transition.tsx` — early-returns
//   - `src/hooks/use-magnetic.ts`, `src/hooks/use-tilt.ts` — internal guards
//   - `src/components/ui/text-scramble.tsx` — `useReducedMotion()`
//   - `src/components/ui/card-highlighter.tsx` — `useMotionSafe()`
//
// Routes that never use motion (legal, contact, blog, docs, careers,
// two-factor, auth, not-found) ship zero Motion runtime in their initial
// bundle.
export function Providers({ children }: { children: ReactNode }) {
  return (
    <ThemeProvider>
      <LenisProvider>{children}</LenisProvider>
    </ThemeProvider>
  );
}
