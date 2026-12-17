"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Truck, Menu, X, Sun, Moon, Settings, LogOut } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SITE, NAV_LINKS } from "@/lib/site";
import { useTheme } from "@/components/providers";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

/* ── Premium Theme Slider ───────────────────────────────────────────────── */

function ThemeSlider() {
  const { theme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (!mounted) {
    return <div className="w-14 h-8" aria-hidden="true" />;
  }

  const isDark = theme === "dark";

  return (
    <button
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={(e) => toggleTheme(e)}
      className="relative w-14 h-8 rounded-full bg-[var(--bg-surface)] border border-[var(--border-default)] transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
    >
      <motion.span
        className="absolute top-1 left-1 w-6 h-6 rounded-full bg-[var(--bg-elevated)] border border-[var(--border-default)] shadow-sm flex items-center justify-center"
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

/* ── User Dropdown ──────────────────────────────────────────────────────── */

function UserDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const pathname = usePathname();

  /* Close on outside click + Escape (WCAG 2.2 SC 2.1.1 / 2.4.3) */
  useEffect(() => {
    if (!open) return;
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [open]);

  /* Close on route change */
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  return (
    <div className="relative" ref={ref}>
      <button
        ref={triggerRef}
        onClick={() => setOpen((prev) => !prev)}
        className="w-8 h-8 rounded-full bg-[var(--accent)] flex items-center justify-center text-[var(--accent-foreground)] text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--border-focus)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]"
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
            className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-lg overflow-hidden z-50"
          >
            <div className="px-4 py-3 border-b border-[var(--border-subtle)]">
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Jordan Diaz
              </p>
              <p className="text-xs text-[var(--text-tertiary)]">
                Fleet Manager
              </p>
            </div>
            <div className="py-1">
              <Link
                href="/app/settings/"
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] transition-colors"
                onClick={() => setOpen(false)}
              >
                <Settings className="size-4 text-[var(--text-tertiary)]" aria-hidden="true" />
                Settings
              </Link>
              <button
                className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-[var(--alert-warning)] hover:bg-[var(--bg-elevated)] transition-colors"
                onClick={() => setOpen(false)}
              >
                <LogOut className="size-4" aria-hidden="true" />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Navbar ──────────────────────────────────────────────────────────────── */

export function Navbar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const prefersReduced = useReducedMotion();

  const headerRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  const isDashboard = pathname?.startsWith("/app");

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 16);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  /* Programmatic close (Escape). Focus restoration is handled by
     useFocusTrap's cleanup (it captured the hamburger as
     document.activeElement when the menu opened) — so closeMenu doesn't
     also call .focus(), avoiding the double-restore where the hook
     cleanup runs after closeMenu and overwrites the explicit target
     with whatever it stored at open time (which on Safari/Firefox can
     differ if the trigger button didn't receive focus on click). */
  const closeMenu = useCallback(() => {
    setIsOpen(false);
  }, []);

  // Focus trap inside the mobile menu panel while it's open.
  useFocusTrap(mobileMenuRef, isOpen);

  // Anchor inert to the dialog panel (not the whole header) so siblings of
  // the dialog INSIDE the header — logo, desktop nav, CTAs — are marked
  // inert + aria-hidden alongside `aria-modal="true"`. Exempt the
  // hamburger so the trigger stays clickable for touch / mouse dismissal.
  useInertBackground(mobileMenuRef, isOpen, [hamburgerRef]);

  // Escape closes the mobile menu.
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, closeMenu]);

  // Close mobile menu on outside click. Focus restoration is handled by
  // useFocusTrap's cleanup, not duplicated here.
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [isOpen]);

  // Close mobile menu when viewport crosses to md+ — otherwise the drawer
  // and hamburger become hidden via `md:hidden` while `isOpen` stays true,
  // leaving focus-trap and inert/aria-hidden active on background content
  // that the user can no longer reach a close control for.
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    const handler = () => { if (mql.matches) setIsOpen(false); };
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  // Close mobile menu on route change.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setIsOpen(false);
  }, [pathname]);

  return (
    <header
      ref={headerRef}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300 pt-[env(safe-area-inset-top)]",
        scrolled
          ? "bg-[var(--bg-base)]/90 backdrop-blur-md border-b border-[var(--border-subtle)]"
          : isDashboard
            ? "bg-[var(--bg-base)] border-b border-[var(--border-subtle)]"
            : "bg-transparent",
      )}
    >
      <nav
        className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[var(--text-primary)] hover:text-[var(--accent-text)] transition-colors"
          aria-label={`${SITE.name} home`}
        >
          <span className="flex items-center justify-center size-8 rounded-lg bg-[var(--accent)] shadow-[0_0_16px_var(--accent-glow)]">
            <Truck className="size-4 text-[var(--accent-foreground)]" aria-hidden="true" />
          </span>
          <span className="font-semibold text-base tracking-tight">{SITE.name}</span>
        </Link>

        {/* Desktop nav (hidden in dashboard) */}
        {!isDashboard && (
          <ul className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href || pathname === link.href.slice(0, -1);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "group/link relative px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "text-[var(--text-primary)] bg-[var(--bg-surface)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]",
                    )}
                  >
                    {link.label}
                    {isActive ? (
                      prefersReduced ? (
                        <span className="absolute bottom-0 left-4 right-4 h-[1.5px] rounded-full bg-[var(--accent)]" />
                      ) : (
                        <motion.span
                          layoutId="marketing-nav-active"
                          className="absolute bottom-0 left-4 right-4 h-[1.5px] rounded-full bg-[var(--accent)]"
                          transition={{ type: "spring", stiffness: 420, damping: 34 }}
                        />
                      )
                    ) : (
                      <span className="absolute bottom-0 left-4 right-4 h-[1.5px] origin-left scale-x-0 rounded-full bg-[var(--accent)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:scale-x-100 motion-reduce:hidden" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}

        {/* Desktop actions */}
        <div className="hidden md:flex items-center gap-3">
          {!isDashboard && (
            <button
              type="button"
              className="flex items-center gap-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm text-[var(--text-tertiary)] hover:text-[var(--text-secondary)] hover:border-[var(--border-default)] transition-colors"
            >
              <span>Search docs</span>
              <kbd className="rounded border border-[var(--border-default)] bg-[var(--bg-elevated)] px-1.5 font-mono text-[10.5px] text-[var(--text-secondary)]">
                ⌘K
              </kbd>
            </button>
          )}
          <ThemeSlider />
          {isDashboard ? (
            <UserDropdown />
          ) : (
            <>
              <Button variant="secondary" size="sm" asChild>
                <Link href="/login/">Sign in</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register/">Start free trial</Link>
              </Button>
            </>
          )}
        </div>

        {/* Mobile menu toggle */}
        <div className="flex md:hidden items-center gap-2">
          <ThemeSlider />
          {isDashboard && <UserDropdown />}
          {!isDashboard && (
            <button
              ref={hamburgerRef}
              onClick={() => setIsOpen((p) => !p)}
              className="flex items-center justify-center size-9 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
              aria-expanded={isOpen}
              aria-controls="mobile-menu"
              aria-label={isOpen ? "Close menu" : "Open menu"}
            >
              {isOpen ? (
                <X className="size-5" aria-hidden="true" />
              ) : (
                <Menu className="size-5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </nav>

      {/* Mobile drawer (marketing pages only) */}
      {!isDashboard && (
        <div
          id="mobile-menu"
          ref={mobileMenuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          tabIndex={-1}
          aria-hidden={!isOpen}
          inert={!isOpen}
          className={cn(
            "md:hidden absolute left-0 right-0 top-full border-t border-[var(--border-subtle)] bg-[var(--bg-base)]/95 backdrop-blur-md transition-all duration-200 ease-out",
            isOpen ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-2 pointer-events-none",
          )}
        >
          <ul className="flex flex-col gap-1 p-4">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href || pathname === link.href.slice(0, -1);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "flex items-center px-4 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      isActive
                        ? "text-[var(--text-primary)] bg-[var(--bg-surface)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                    )}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>
          <div className="flex flex-col gap-2 p-4 pt-2 border-t border-[var(--border-subtle)]">
            <Button variant="secondary" asChild>
              <Link href="/login/" onClick={() => setIsOpen(false)}>
                Sign in
              </Link>
            </Button>
            <Button asChild>
              <Link href="/register/" onClick={() => setIsOpen(false)}>
                Start free
              </Link>
            </Button>
          </div>
        </div>
      )}
    </header>
  );
}
