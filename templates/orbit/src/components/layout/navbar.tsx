"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { Menu, X, Zap, Sun, Moon } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Button } from "@/components/ui/button";
import { NAV_LINKS, SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/providers";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

function NavThemeSlider() {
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
        "relative w-12 h-6 rounded-full border transition-colors duration-300",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--bg-base)]",
        isDark
          ? "bg-[var(--bg-elevated)] border-[var(--border-default)]"
          : "bg-[var(--bg-overlay)] border-[var(--border-default)]",
      )}
    >
      {mounted && (
        <motion.span
          className="absolute top-0.5 left-0.5 w-5 h-5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-default)] shadow-sm flex items-center justify-center"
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
                <Moon size={10} className="text-[var(--brand-accent-text)]" />
              ) : (
                <Sun size={10} className="text-[var(--brand-accent-text)]" />
              )}
            </motion.span>
          </AnimatePresence>
        </motion.span>
      )}
    </button>
  );
}

interface NavbarProps {
  onLinkClick?: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}

export function Navbar({ onLinkClick }: NavbarProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const navRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  // Close menu on click outside — restore focus to the trigger so keyboard / AT
  // users don't end up on a removed menu element falling back to document.body.
  useEffect(() => {
    if (!mobileOpen) return;
    const handler = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [mobileOpen]);

  // Mobile menu focus trap via shared hook, with Escape to close.
  const closeMenu = useCallback(() => {
    setMobileOpen(false);
    hamburgerRef.current?.focus();
  }, []);
  useFocusTrap(mobileMenuRef, mobileOpen);
  // Anchor inert to the dialog panel (not the whole header) so siblings of
  // the dialog INSIDE the header — logo, desktop nav, theme slider, CTAs
  // — are marked inert + aria-hidden alongside `aria-modal="true"`.
  // Exempt the hamburger so the trigger stays clickable for touch / mouse
  // dismissal.
  useInertBackground(mobileMenuRef, mobileOpen, [hamburgerRef]);
  useEffect(() => {
    if (!mobileOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [mobileOpen, closeMenu]);

  // Close mobile menu when viewport crosses to md+ — otherwise the drawer
  // and hamburger become hidden via `md:hidden` while `mobileOpen` stays
  // true, leaving focus-trap and inert/aria-hidden active on background
  // content that the user can no longer reach a close control for.
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    const handler = () => { if (mql.matches) setMobileOpen(false); };
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: close menu on navigation
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 w-full border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/80 backdrop-blur-md pt-[env(safe-area-inset-top)]"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="flex h-14 items-center justify-between gap-6">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold text-[var(--text-primary)] hover:text-[var(--brand-accent-text)] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded bg-[var(--brand-accent-solid)]">
              <Zap size={13} className="text-white" strokeWidth={2.5} />
            </span>
            <span className="font-geist font-bold tracking-tight">{SITE.name}</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const isActive =
                pathname === link.href || pathname.startsWith(link.href.replace("#", ""));
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={(e) => onLinkClick?.(e, link.href)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group/link relative px-3 py-1.5 rounded-md text-sm transition-colors",
                    isActive
                      ? "text-[var(--text-primary)] bg-[var(--bg-surface)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]",
                  )}
                >
                  {link.label}
                  {isActive ? (
                    prefersReduced ? (
                      <span className="absolute bottom-0 left-3 right-3 h-[1.5px] rounded-full bg-[var(--brand-accent)]" />
                    ) : (
                      <motion.span
                        layoutId="marketing-nav-active"
                        className="absolute bottom-0 left-3 right-3 h-[1.5px] rounded-full bg-[var(--brand-accent)]"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )
                  ) : (
                    <span className="absolute bottom-0 left-3 right-3 h-[1.5px] origin-left scale-x-0 rounded-full bg-[var(--brand-accent)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:scale-x-100 motion-reduce:hidden" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Desktop CTA + theme */}
          <div className="hidden md:flex items-center gap-3">
            <NavThemeSlider />
            <Button variant="ghost" size="sm" asChild>
              <Link href="/login/">Log in</Link>
            </Button>
            <Button size="sm" asChild>
              <Link href="/register/">Start free</Link>
            </Button>
          </div>

          {/* Mobile toggle */}
          <button
            ref={hamburgerRef}
            type="button"
            className="md:hidden p-2 rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile menu — always rendered (for transitions + focus trap +
          inert). Absolute-positioned under the nav row so the closed
          menu doesn't reserve vertical space inside the sticky header. */}
      <div
        id="mobile-menu"
        ref={mobileMenuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        tabIndex={-1}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen}
        className={cn(
          "md:hidden absolute left-0 right-0 top-full border-t border-[var(--border-subtle)] bg-[var(--bg-base)] px-4 pb-4 pt-3 transition-all duration-200 ease-out",
          mobileOpen
            ? "opacity-100 translate-y-0 pointer-events-auto"
            : "opacity-0 -translate-y-2 pointer-events-none",
        )}
      >
        <nav className="flex flex-col gap-1 mb-4" aria-label="Mobile navigation links">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "px-3 py-2 rounded-md text-sm transition-colors",
                  isActive
                    ? "text-[var(--text-primary)] bg-[var(--bg-surface)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="flex items-center gap-3 mb-3">
          <NavThemeSlider />
          <span className="text-xs text-[var(--text-tertiary)]">Theme</span>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" className="flex-1" asChild>
            <Link href="/login/" onClick={() => setMobileOpen(false)}>Log in</Link>
          </Button>
          <Button size="sm" className="flex-1" asChild>
            <Link href="/register/" onClick={() => setMobileOpen(false)}>Start free</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
