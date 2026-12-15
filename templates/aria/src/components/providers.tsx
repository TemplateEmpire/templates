"use client";

import {
  createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode,
} from "react";

export type Theme = "light" | "dark" | "system";
export type ResolvedTheme = "light" | "dark";

const VALID_THEMES: readonly Theme[] = ["light", "dark", "system"];
const MOTION_STORAGE_KEY = "te-motion-preference";

function isValidTheme(value: unknown): value is Theme {
  return typeof value === "string" && (VALID_THEMES as readonly string[]).includes(value);
}

interface ThemeContextValue {
  theme: Theme;
  resolvedTheme: ResolvedTheme;
  setTheme: (theme: Theme) => void;
}

const ThemeContext = createContext<ThemeContextValue>({
  theme: "light",
  resolvedTheme: "light",
  setTheme: () => {},
});

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}

const STORAGE_KEY = "te-theme";

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "light";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

// localStorage can throw in privacy-restricted contexts (Safari Private Browsing,
// embedded browsers with storage denied, quota-exceeded). All reads/writes here
// fall back to safe defaults rather than crashing the theme system.
//
// We also validate the stored value against the Theme union. Corrupted or
// previous-schema values would otherwise flow through `resolveTheme` and
// `applyTheme` would add/remove the wrong classes.
function getStoredTheme(): Theme {
  if (typeof window === "undefined") return "light";
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return isValidTheme(raw) ? raw : "light";
  } catch {
    return "light";
  }
}

function setStoredTheme(theme: Theme): void {
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // Storage denied: accept the theme for this session, re-prompt next visit.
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
  }>({ theme: "light", resolvedTheme: "light" });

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
  // MotionConfig moved out of the root layout. Marketing surface mostly
  // migrated to CSS keyframes (see `.animate-fade-up` / `.animate-fade-in`
  // / `.animate-scale-in` / `.animate-enter` utility classes in
  // `globals.css`); the dashboard still uses raw `motion.*` for
  // AnimatePresence + layoutId interactions, so it gets its own
  // `<MotionScope>` wrapper (hardcoded `reducedMotion="user"`) at the
  // route-layout level. See `src/components/layout/motion-scope.tsx`.
  //
  // Marketing-side motion components that still use raw `motion.*`
  // (`blur-text`, `tilted-card`, `page-transition`, `lib/motion.MotionDiv`)
  // all gate internally on `useMotionPreference()` / `useMotionSafe()`, so
  // they remain reduced-motion safe even without a parent `MotionConfig`.
  //
  // Routes that never use motion (legal, contact, blog, integrations,
  // most marketing pages) now ship zero Motion runtime in their initial
  // bundle, a meaningful TBT win.
  return <ThemeProvider>{children}</ThemeProvider>;
}

/** Inline script rendered before app hydration to mirror the saved manual
 *  motion preference onto the root element. The CSS reduced-motion layer keys
 *  off this attribute, so persisted "disabled" motion suppresses CSS
 *  animations immediately on reload, before React hooks run. */
export function MotionScript() {
  const script = `
    (function(){
      try {
        if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          document.documentElement.setAttribute('data-reduce-motion', 'true');
          return;
        }
        var s = localStorage.getItem(${JSON.stringify(MOTION_STORAGE_KEY)});
        if (s === 'disabled') document.documentElement.setAttribute('data-reduce-motion', 'true');
        else if (s === 'enabled') document.documentElement.setAttribute('data-reduce-motion', 'false');
      } catch (e) { /* storage denied */ }
    })();
  `.trim();
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}

/** Inline script rendered early in body to apply the stored theme class.
 *  Wrapped in try/catch because localStorage throws in privacy-restricted contexts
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
      var s='light';
      try { s = localStorage.getItem(${JSON.stringify(STORAGE_KEY)}) || 'light'; } catch (e) { /* storage denied */ }
      var r=s==='system'?(window.matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):s;
      document.documentElement.classList.remove('dark','light');
      document.documentElement.classList.add(r);
    })();
  `.trim();
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
