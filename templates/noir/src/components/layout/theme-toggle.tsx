"use client";

import { MoonStar, SunMedium } from "lucide-react";
import { useTheme } from "@/components/providers";

export function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  const label = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      aria-label={label}
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        document.documentElement.style.setProperty("--vt-x", `${Math.round(rect.left + rect.width / 2)}px`);
        document.documentElement.style.setProperty("--vt-y", `${Math.round(rect.top + rect.height / 2)}px`);
        toggleTheme();
      }}
      className="relative inline-flex h-8 w-[3.75rem] shrink-0 items-center rounded-full border border-border bg-card/55 transition-colors duration-300 hover:border-primary/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
    >
      {/* Track icons */}
      <span className="pointer-events-none absolute left-2 text-muted-foreground/60">
        <SunMedium size={13} />
      </span>
      <span className="pointer-events-none absolute right-2 text-muted-foreground/60">
        <MoonStar size={13} />
      </span>
      {/* Thumb */}
      <span
        className={`pointer-events-none absolute flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-sm transition-transform duration-300 ease-[var(--ease-luxury)] ${
          isDark ? "translate-x-[1.875rem]" : "translate-x-[0.175rem]"
        }`}
      >
        {isDark ? <MoonStar size={12} /> : <SunMedium size={12} />}
      </span>
    </button>
  );
}
