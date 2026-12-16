"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Bell, Settings, LogOut, Sun, Moon, Zap, Search } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/providers";

/* ─── Theme Slider ─────────────────────────────────────────────────────────── */
function ThemeSlider() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe one-time mount marker
  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === "dark";

  return (
    <button
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={(e) => toggleTheme(e)}
      className={cn(
        "relative w-14 h-7 rounded-full border transition-colors duration-300",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]",
        isDark
          ? "bg-[var(--bg-elevated)] border-[var(--border-default)]"
          : "bg-[var(--bg-overlay)] border-[var(--border-default)]",
      )}
    >
      {mounted && (
        <motion.span
          className="absolute top-0.5 left-0.5 w-6 h-6 rounded-full bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-sm flex items-center justify-center"
          animate={{ x: isDark ? 26 : 0 }}
          transition={{ type: "spring", stiffness: 500, damping: 30 }}
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={isDark ? "moon" : "sun"}
              initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
              transition={{ duration: 0.15 }}
            >
              {isDark ? (
                <Moon size={12} className="text-[var(--brand-accent-text)]" />
              ) : (
                <Sun size={12} className="text-[var(--brand-accent-text)]" />
              )}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      )}
    </button>
  );
}

/* ─── User Dropdown ────────────────────────────────────────────────────────── */
function UserDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const pathname = usePathname();

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [open]);

  // Close on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: route-change reset is a side-effect, not a derived value
    setOpen(false);
  }, [pathname]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-8 h-8 rounded-full bg-[var(--brand-accent-solid)] flex items-center justify-center text-white text-[10px] font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
        aria-haspopup="true"
        aria-expanded={open}
        aria-label="User menu"
      >
        WZ
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-[var(--bg-elevated)] border border-[var(--border-default)] shadow-lg overflow-hidden z-50"
          >
            <div className="px-4 py-3 border-b border-[var(--border-subtle)]">
              <p className="text-sm font-semibold text-[var(--text-primary)]">Wei Zhang</p>
              <p className="text-xs text-[var(--text-tertiary)]">wei@example.com</p>
            </div>
            <div className="py-1">
              <Link
                href="/app/settings/"
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
                onClick={() => setOpen(false)}
              >
                <Settings size={16} className="text-[var(--text-secondary)]" />
                Settings
              </Link>
              <button
                className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-[var(--priority-urgent)] hover:bg-[var(--bg-surface)] transition-colors"
                onClick={() => setOpen(false)}
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ─── Dashboard Header ─────────────────────────────────────────────────────── */
export function DashboardHeader() {
  return (
    <header className="sticky top-0 z-40 w-full h-14 flex items-center justify-between gap-4 px-4 sm:px-5 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/80 backdrop-blur-md">
      {/* Left: Logo */}
      <Link
        href="/"
        className="flex items-center gap-2 font-semibold text-[var(--text-primary)] hover:text-[var(--brand-accent-text)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded bg-[var(--brand-accent-solid)]">
          <Zap size={13} className="text-white" strokeWidth={2.5} />
        </span>
        <span className="font-geist font-bold tracking-tight">Orbit</span>
      </Link>

      {/* Center: search placeholder (optional) */}
      <div className="hidden md:flex flex-1 max-w-md mx-auto">
        <div className="flex items-center gap-2 w-full px-3 py-1.5 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-[var(--text-tertiary)] text-xs">
          <Search size={14} />
          <span>Search issues, projects...</span>
          <kbd className="ml-auto px-1.5 py-0.5 rounded bg-[var(--bg-elevated)] border border-[var(--border-subtle)] text-[10px]">/</kbd>
        </div>
      </div>

      {/* Right: actions */}
      <div className="flex items-center gap-3">
        <ThemeSlider />
        <button
          className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors relative"
          aria-label="Notifications"
        >
          <Bell size={16} />
          <span className="absolute top-1 right-1 w-2 h-2 bg-[var(--brand-accent-solid)] rounded-full" aria-hidden="true" />
        </button>
        <UserDropdown />
      </div>
    </header>
  );
}
