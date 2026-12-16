"use client";

import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/lib/hooks/use-theme";
import { cn } from "@/lib/utils";

interface ThemeToggleProps {
  className?: string;
}

/**
 * Premium slider theme toggle (role="switch") with a mounted guard to
 * prevent hydration mismatch. Renders as an invisible placeholder until
 * mounted, then fades in.
 *
 * Visibility tuned for both themes:
 *  - Track: border uses `--border-strong` for a clear outline against
 *    either bg-surface or bg-elevated.
 *  - Icons: full opacity on the active side, 55% on the inactive side
 *    (both remain visible, neither fights for attention).
 *  - Thumb: accent on dark, deep-ink on light, with a soft glow so
 *    it reads on pale off-white backgrounds.
 */
export function ThemeToggle({ className }: ThemeToggleProps) {
  const { theme, toggle, mounted } = useTheme();
  const isLight = theme === "light";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isLight}
      aria-label={`Switch to ${isLight ? "dark" : "light"} mode`}
      onClick={() => toggle()}
      className={cn(
        "relative inline-flex h-8 w-[58px] shrink-0 items-center rounded-full border transition-colors duration-300",
        "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)]",
        "bg-[var(--bg-surface)] border-[var(--border-strong)]",
        "hover:border-[var(--accent-border)]",
        mounted ? "opacity-100" : "opacity-0",
        className,
      )}
    >
      {/* Track icons */}
      <Moon
        size={14}
        strokeWidth={2}
        className={cn(
          "absolute left-2 transition-opacity duration-200",
          isLight ? "opacity-55" : "opacity-100",
        )}
        style={{ color: "var(--text-primary)" }}
        aria-hidden="true"
      />
      <Sun
        size={14}
        strokeWidth={2}
        className={cn(
          "absolute right-2 transition-opacity duration-200",
          isLight ? "opacity-100" : "opacity-55",
        )}
        style={{ color: "var(--text-primary)" }}
        aria-hidden="true"
      />
      {/* Thumb */}
      <span
        className={cn(
          "pointer-events-none block h-6 w-6 rounded-full transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
          isLight ? "translate-x-[29px]" : "translate-x-[3px]",
        )}
        style={{
          backgroundColor: "var(--accent)",
          boxShadow:
            "0 0 12px var(--accent-glow), 0 1px 2px var(--shadow-overlay)",
        }}
        aria-hidden="true"
      />
    </button>
  );
}
