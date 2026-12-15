"use client";

import { ThemeProvider, useTheme as useNextTheme } from "next-themes";

type Theme = "light" | "dark";

interface ThemeContextValue {
  theme: Theme;
  toggleTheme: (e?: React.MouseEvent) => void;
}

/**
 * Drop-in replacement for the old custom useTheme.
 * Wraps next-themes and adds View Transitions API support.
 */
export function useTheme(): ThemeContextValue {
  const { resolvedTheme, setTheme } = useNextTheme();
  const theme = (resolvedTheme as Theme) ?? "dark";

  function toggleTheme(e?: React.MouseEvent) {
    const next = theme === "light" ? "dark" : "light";

    const apply = () => setTheme(next);

    const supportsVT = typeof document !== "undefined" && "startViewTransition" in document;
    const prefersReduced = typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (supportsVT && !prefersReduced && e) {
      document.documentElement.style.setProperty("--vt-x", `${e.clientX}px`);
      document.documentElement.style.setProperty("--vt-y", `${e.clientY}px`);
      (document as unknown as { startViewTransition: (cb: () => void) => void }).startViewTransition(apply);
    } else {
      apply();
    }
  }

  return { theme, toggleTheme };
}

export function Providers({
  children,
  defaultTheme = "dark",
}: {
  children: React.ReactNode;
  defaultTheme?: Theme;
}) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme={defaultTheme}
      enableSystem={false}
      disableTransitionOnChange={false}
      storageKey="theme"
    >
      {children}
    </ThemeProvider>
  );
}
