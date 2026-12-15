"use client";

import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from "react";
import { MotionConfig } from "motion/react";
import { LenisProvider } from "@/components/providers/lenis-provider";

export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const VALID_THEMES: readonly Theme[] = ["light", "dark", "system"];

function isValidTheme(value: unknown): value is Theme {
  return typeof value === "string" && (VALID_THEMES as readonly string[]).includes(value);
}

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "dark",
  resolvedTheme: "dark",
  setTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

const STORAGE_KEY = "te-theme";

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// localStorage can throw in privacy-restricted contexts (Safari Private Browsing,
// embedded browsers with storage denied, quota-exceeded). All reads/writes here
// fall back to safe defaults rather than crashing the theme system.
//
// We also validate the stored value against the Theme union — corrupted or
// previous-schema values would otherwise flow through `resolveTheme` and
// `applyTheme` would add/remove the wrong classes.
function getStoredTheme(): Theme {
  if (typeof window === "undefined") return "dark";
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return isValidTheme(raw) ? raw : "dark";
  } catch {
    return "dark";
  }
}

function setStoredTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage denied — accept the theme for this session, re-prompt next visit.
  }
}

function resolveTheme(theme: Theme): ResolvedTheme {
  return theme === "system" ? getSystemTheme() : theme;
}

function applyTheme(resolved: ResolvedTheme): void {
  const root = document.documentElement;
  const toRemove = resolved === "dark" ? "light" : "dark";
  if (root.classList.contains(toRemove) || !root.classList.contains(resolved)) {
    root.classList.remove(toRemove);
    root.classList.add(resolved);
  }
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [{ theme, resolvedTheme }, setThemeState] = useState<{
    theme: Theme;
    resolvedTheme: ResolvedTheme;
  }>({ theme: "dark", resolvedTheme: "dark" });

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
    setStoredTheme(newTheme);
    const resolved = resolveTheme(newTheme);
    applyTheme(resolved);
    setThemeState({ theme: newTheme, resolvedTheme: resolved });
  }, []);

  const contextValue = useMemo(
    () => ({ theme, resolvedTheme, setTheme }),
    [theme, resolvedTheme, setTheme],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}

export function Providers({ children }: { children: ReactNode }) {
  // MotionConfig reducedMotion="user" makes every <motion.*> component honour
  // the visitor's OS prefers-reduced-motion setting automatically. Without
  // this, raw motion.* usage in downstream components ignores the preference
  // because the global CSS reduced-motion override only caps CSS
  // animation/transition durations — it cannot stop Motion's JS-driven
  // spring/transform values.
  //
  // CSS-first migration status (refactor/css-first-animations, May 2026):
  // The marketing sections (hero, stats-bar, features, how-it-works,
  // testimonials, pricing-preview, cta) were migrated from raw `motion.*`
  // declarative entry animations to CSS keyframe utilities — see the
  // `.animate-fade-up`, `.animate-fade-in`, `.animate-scale-in` blocks in
  // globals.css plus the dedicated `(prefers-reduced-motion: reduce)`
  // override that disables them. The dashboard route still uses raw
  // `motion.*` and gets a route-scoped `<MotionScope>` (see
  // src/components/layout/motion-scope.tsx + dashboard/layout.tsx).
  // Auth routes (login, register, forgot-password) contain no raw
  // `motion.*` and inherit `reducedMotion="user"` from this root
  // MotionConfig — no per-route MotionScope needed there.
  //
  // Why MotionConfig still lives at the root: the marketing Navbar uses a
  // `motion.span` with `layoutId` for the shared-layout active-link
  // indicator. Without root MotionConfig, that one indicator would ignore
  // the visitor's reduced-motion preference on every page. Once Navbar is
  // purged of Motion (they
  // replaced `motion.*` with plain conditional render + CSS transitions),
  // the root MotionConfig can move down to the route layouts that still
  // need it, and motion-free routes (legal, contact, integrations, blog,
  // marketing) will ship zero Motion runtime in their initial bundle.
  return (
    <MotionConfig reducedMotion="user">
      <LenisProvider>
        <ThemeProvider>{children}</ThemeProvider>
      </LenisProvider>
    </MotionConfig>
  );
}

/** Inline script rendered early in body to apply the stored theme class.
 *  Wrapped in try/catch — localStorage throws in privacy-restricted contexts
 *  (Safari Private Browsing, embedded browsers with storage denied), and a
 *  raw throw here would prevent the theme class from being applied at all,
 *  leaving the user on whatever the SSR class is. Reduces but does not fully
 *  eliminate FOUC. */
export function ThemeScript() {
  // Interpolate STORAGE_KEY rather than hardcoding 'te-theme' so the inline
  // script and the React theme code share a single source of truth.
  // JSON.stringify quotes the key safely (handles special chars, newlines).
  const script = `
    (function(){
      var s='dark';
      try { s = localStorage.getItem(${JSON.stringify(STORAGE_KEY)}) || 'dark'; } catch (e) { /* storage denied */ }
      var r=s==='system'?(window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):s;
      document.documentElement.classList.remove('dark','light');
      document.documentElement.classList.add(r);
    })();
  `.trim();
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
