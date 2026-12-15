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
  // this, raw motion.* usage in downstream components (DashboardSidebar,
  // BlurText, settings page transitions etc.) ignores the preference because
  // the global CSS reduced-motion override only caps CSS animation/transition
  // durations — it cannot stop Motion's JS-driven spring/transform values.
  // Foundation-level guard; cascades to every kit.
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
