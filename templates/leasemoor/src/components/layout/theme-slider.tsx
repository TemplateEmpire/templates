"use client";

import { useState, useEffect } from "react";
import { Sun, Moon } from "lucide-react";
import { motion } from "motion/react";

/**
 * Premium theme toggle slider with role="switch" and hydration-safe mounted guard.
 * Reads/writes to localStorage("theme") and toggles html.light class.
 */
export default function ThemeSlider() {
  const [mounted, setMounted] = useState(false);
  const [isDark, setIsDark] = useState(true);

  // Mounted guard prevents hydration mismatch — SSR always renders dark.
  // setState in mount effect is intentional: reads browser-only localStorage
  // and reconciles client state after hydration.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setIsDark(localStorage.getItem("theme") !== "light"); setMounted(true); }, []);

  function toggle() {
    const next = isDark ? "light" : "dark";
    setIsDark(!isDark);
    document.documentElement.classList.toggle("light", next === "light");
    localStorage.setItem("theme", next);
  }

  // Before mount, render a placeholder to avoid layout shift
  if (!mounted) {
    return (
      <div
        className="h-8 w-14 rounded-full"
        style={{ backgroundColor: "var(--scrim-white-06)" }}
        aria-hidden="true"
      />
    );
  }

  return (
    <button
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggle}
      className="relative flex h-8 w-14 shrink-0 cursor-pointer items-center rounded-full p-1 transition-colors duration-200"
      style={{
        backgroundColor: isDark
          ? "var(--scrim-white-08)"
          : "var(--glow-accent-soft)",
        borderWidth: "1px",
        borderStyle: "solid",
        borderColor: "var(--scrim-white-10)",
      }}
    >
      {/* Track icons */}
      <Moon
        size={10}
        className="absolute left-2 top-1/2 -translate-y-1/2 transition-opacity"
        style={{
          color: "var(--text-tertiary)",
          opacity: isDark ? 0.3 : 0.7,
        }}
      />
      <Sun
        size={10}
        className="absolute right-2 top-1/2 -translate-y-1/2 transition-opacity"
        style={{
          color: "var(--brand-accent-text)",
          opacity: isDark ? 0.7 : 0.3,
        }}
      />

      {/* Thumb */}
      <motion.span
        layout
        transition={{ type: "spring", stiffness: 500, damping: 35 }}
        className="flex h-6 w-6 items-center justify-center rounded-full"
        style={{
          backgroundColor: isDark ? "var(--bg-elevated)" : "var(--brand-accent)",
          boxShadow: isDark
            ? "0 1px 4px var(--scrim-black-40)"
            : "0 1px 8px var(--glow-accent-medium)",
          marginLeft: isDark ? 0 : "auto",
        }}
      >
        {isDark ? (
          <Moon size={12} style={{ color: "var(--text-primary)" }} />
        ) : (
          <Sun size={12} style={{ color: "var(--on-accent)" }} />
        )}
      </motion.span>
    </button>
  );
}
