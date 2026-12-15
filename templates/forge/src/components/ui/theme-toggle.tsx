"use client";

import { useSyncExternalStore } from "react";
import { Sun, Moon } from "lucide-react";
import { THEME_EVENT, applyTheme, emitThemeChange, readStoredTheme, writeStoredTheme, type ResolvedStoredTheme } from "@/lib/theme-storage";
import { useViewTransition } from "@/lib/animations/use-view-transition";

function subscribe(cb: () => void): () => void {
  window.addEventListener(THEME_EVENT, cb);
  return () => window.removeEventListener(THEME_EVENT, cb);
}

function getSnapshot(): ResolvedStoredTheme {
  const theme = readStoredTheme();
  return theme === "system" ? "dark" : theme;
}

function getServerSnapshot(): ResolvedStoredTheme {
  return "dark";
}

export function ThemeToggle() {
  // useSyncExternalStore: SSR-safe localStorage read.
  // Server renders "dark" (getServerSnapshot). Client hydrates with "dark"
  // (avoids React hydration error 418), then reads actual localStorage
  // value and re-renders only the icon if needed. Theme colours are handled
  // by the inline script in layout.tsx before React hydrates.
  const theme = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  const runViewTransition = useViewTransition();

  function toggle(e: React.MouseEvent<HTMLButtonElement>) {
    const next: ResolvedStoredTheme = theme === "dark" ? "light" : "dark";
    runViewTransition(e, () => {
      writeStoredTheme(next);
      applyTheme(next);
      emitThemeChange();
    });
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
      className="flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)]/50 backdrop-blur-md text-[var(--text-tertiary)] transition-[color,background-color,border-color,box-shadow] hover:border-[var(--border-strong)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-secondary)] hover:shadow-[0_0_12px_var(--brand-glow)]"
    >
      {theme === "dark" ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
    </button>
  );
}
