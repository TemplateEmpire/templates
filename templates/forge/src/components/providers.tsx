"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { MotionConfig } from "motion/react";
import { LenisProvider } from "@/components/providers/lenis-provider";
import { readStoredTheme, writeStoredTheme, type ResolvedStoredTheme, type StoredTheme } from "@/lib/theme-storage";

export type Theme = StoredTheme;
export type ResolvedTheme = ResolvedStoredTheme;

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

function getSystemTheme(): ResolvedTheme {
  if (typeof window === "undefined") return "dark";
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

function getStoredTheme(): Theme {
  return readStoredTheme();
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
    writeStoredTheme(newTheme);
    const resolved = resolveTheme(newTheme);
    applyTheme(resolved);
    setThemeState({ theme: newTheme, resolvedTheme: resolved });
  }, []);

  const contextValue = useMemo(() => ({ theme, resolvedTheme, setTheme }), [theme, resolvedTheme, setTheme]);

  return <ThemeContext.Provider value={contextValue}>{children}</ThemeContext.Provider>;
}

export function Providers({ children }: { children: ReactNode }) {
  // MotionConfig reducedMotion="user" strips transform/opacity tweens when
  // prefers-reduced-motion is set. Infinite repeat loops (repeat: Infinity)
  // still need explicit useReducedMotion gating in their component — see
  // src/lib/motion.tsx for the full note.
  return (
    <MotionConfig reducedMotion="user">
      <LenisProvider>
        <ThemeProvider>{children}</ThemeProvider>
      </LenisProvider>
    </MotionConfig>
  );
}
