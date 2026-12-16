"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  ChevronRight,
  LogOut,
  Menu,
  Moon,
  Search,
  Settings,
  Sun,
} from "lucide-react";
import { useTheme } from "@/components/providers";

/*
 * DashboardTopbar — the top bar rendered inside the app shell's main column.
 *
 * Lives next to the sidebar (not over it), so the sidebar reaches the top
 * of the viewport unobstructed. Carries the breadcrumb derived from the
 * current path, the global ⌘K search button, theme slider, and the user
 * dropdown. Deliberately has NO brand logo — the sidebar owns that.
 */

interface DashboardTopbarProps {
  onOpenMobileNav: () => void;
}

export function DashboardTopbar({ onOpenMobileNav }: DashboardTopbarProps) {
  const pathname = usePathname();
  const crumbs = useMemo(() => buildCrumbs(pathname), [pathname]);

  return (
    <header
      className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/85 px-4 backdrop-blur-md lg:px-6"
      aria-label="Page bar"
    >
      {/* Mobile nav trigger */}
      <button
        type="button"
        onClick={onOpenMobileNav}
        className="flex size-9 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] md:hidden"
        aria-label="Open navigation"
      >
        <Menu className="size-4" aria-hidden="true" />
      </button>

      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="min-w-0 flex-1">
        <ol className="flex items-center gap-1 text-sm">
          {crumbs.map((c, i) => {
            const isLast = i === crumbs.length - 1;
            return (
              <li key={c.href} className="flex min-w-0 items-center gap-1">
                {i > 0 && (
                  <ChevronRight
                    className="size-3.5 shrink-0 text-[var(--text-tertiary)]"
                    aria-hidden="true"
                  />
                )}
                {isLast ? (
                  <span
                    className="truncate font-semibold text-[var(--text-primary)]"
                    aria-current="page"
                  >
                    {c.label}
                  </span>
                ) : (
                  <Link
                    href={c.href}
                    className="truncate rounded px-1 text-[var(--text-tertiary)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)]"
                  >
                    {c.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Right-aligned tools */}
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          className="hidden items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-tertiary)] transition-colors hover:border-[var(--border-default)] hover:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] sm:flex"
          aria-label="Search ⌘K"
        >
          <Search className="size-3.5" aria-hidden="true" />
          <span>Search</span>
          <kbd className="rounded border border-[var(--border-default)] bg-[var(--bg-elevated)] px-1.5 font-mono text-[10.5px] text-[var(--text-secondary)]">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          className="flex size-9 items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] sm:hidden"
          aria-label="Search"
        >
          <Search className="size-4" aria-hidden="true" />
        </button>

        <ThemeSlider />
        <UserDropdown />
      </div>
    </header>
  );
}

/* ── Theme slider ────────────────────────────────────────────────── */
function ThemeSlider() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="h-8 w-14" aria-hidden="true" />;
  }

  const isDark = theme === "dark";

  return (
    <button
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={(e) => toggleTheme(e)}
      className="relative h-8 w-14 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
    >
      <motion.span
        className="absolute left-1 top-1 flex size-6 items-center justify-center rounded-full border border-[var(--border-default)] bg-[var(--bg-elevated)] shadow-sm"
        animate={{ x: isDark ? 22 : 0 }}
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
              <Moon className="size-3" aria-hidden="true" />
            ) : (
              <Sun className="size-3" aria-hidden="true" />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  );
}

/* ── User dropdown ──────────────────────────────────────────────── */
function UserDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  return (
    <div className="relative" ref={ref}>
      <button
        ref={triggerRef}
        onClick={() => setOpen((prev) => !prev)}
        className="flex size-8 items-center justify-center rounded-full bg-[var(--accent)] text-xs font-bold text-[var(--accent-foreground)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
        aria-expanded={open}
      >
        <span aria-hidden="true">JD</span>
        <span className="sr-only">User menu</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full z-50 mt-2 w-56 overflow-hidden rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] shadow-lg"
          >
            <div className="border-b border-[var(--border-subtle)] px-4 py-3">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Jordan Diaz
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">Fleet Manager</p>
            </div>
            <div className="py-1">
              <Link
                href="/app/settings/"
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)]"
              >
                <Settings
                  className="size-4 text-[var(--text-tertiary)]"
                  aria-hidden="true"
                />
                Settings
              </Link>
              <Link
                href="/app/billing/"
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--bg-elevated)]"
              >
                <Settings
                  className="size-4 text-[var(--text-tertiary)]"
                  aria-hidden="true"
                />
                Billing
              </Link>
              <Link
                href="/"
                className="flex w-full items-center gap-2 px-4 py-2.5 text-sm text-[var(--alert-warning)] transition-colors hover:bg-[var(--bg-elevated)]"
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Breadcrumb builder ─────────────────────────────────────────── */
interface Crumb {
  href: string;
  label: string;
}

function buildCrumbs(pathname: string): Crumb[] {
  const parts = pathname.replace(/\/$/, "").split("/").filter(Boolean);
  if (parts.length === 0 || parts[0] !== "app") {
    return [{ href: "/app/", label: "Fleet Overview" }];
  }
  if (parts.length === 1) {
    return [{ href: "/app/", label: "Fleet Overview" }];
  }
  const crumbs: Crumb[] = [{ href: "/app/", label: "Dashboard" }];
  let href = "/app";
  for (let i = 1; i < parts.length; i++) {
    href += "/" + parts[i];
    crumbs.push({ href: href + "/", label: prettify(parts[i]) });
  }
  return crumbs;
}

function prettify(slug: string): string {
  const overrides: Record<string, string> = {
    "fleet-map": "Fleet Map",
    "route-optimizer": "Route Optimiser",
    "customer-tracking": "Customer Tracking",
  };
  if (overrides[slug]) return overrides[slug];
  return slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}
