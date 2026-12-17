"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Menu, X, Activity, Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import { NAV_LINKS } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/providers";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

export function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const prefersReduced = useReducedMotion();

  const headerRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", handler, { passive: true });
    return () => window.removeEventListener("scroll", handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: close menu on navigation
    setOpen(false);
  }, [pathname]);

  // Close menu on click outside, returning focus to the trigger so keyboard /
  // AT users don't end up on a removed menu element falling back to body.
  useEffect(() => {
    if (!open) return;
    const handler = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [open]);

  // Mobile menu focus trap + Escape to close + inert background.
  const closeMenu = useCallback(() => {
    setOpen(false);
    hamburgerRef.current?.focus();
  }, []);
  useFocusTrap(mobileMenuRef, open);
  // Anchor inert to the dialog panel (not the whole header) so siblings of
  // the dialog INSIDE the header — logo, desktop nav, theme toggle — are
  // marked inert + aria-hidden alongside `aria-modal="true"`. Exempt the
  // hamburger so the trigger stays clickable for touch / mouse dismissal.
  useInertBackground(mobileMenuRef, open, [hamburgerRef]);
  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [open, closeMenu]);

  // Close mobile menu when viewport crosses to md+ — otherwise the drawer
  // and hamburger become hidden via `md:hidden` while `open` stays true,
  // leaving focus-trap and inert/aria-hidden active on background content
  // that the user can no longer reach a close control for.
  useEffect(() => {
    const mql = window.matchMedia("(min-width: 768px)");
    const handler = () => { if (mql.matches) setOpen(false); };
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  return (
    <header
      ref={headerRef}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300 pt-[env(safe-area-inset-top)]",
        scrolled
          ? "bg-(--bg-surface)/90 backdrop-blur-md border-b border-(--border-default) shadow-sm"
          : "bg-transparent"
      )}
    >
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6"
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 font-bold text-lg text-(--text-primary)"
          aria-label="Crewholt home"
        >
          <span
            className="flex h-8 w-8 items-center justify-center rounded-lg bg-(--brand-rose)"
            aria-hidden="true"
          >
            <Activity className="h-4 w-4 text-(--bg-deep)" strokeWidth={2.5} />
          </span>
          Crewholt
        </Link>

        {/* Desktop nav */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group/link relative px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                    isActive
                      ? "text-(--brand-rose) bg-(--brand-rose-muted)"
                      : "text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)"
                  )}
                >
                  {link.label}
                  {isActive ? (
                    prefersReduced ? (
                      <span className="absolute bottom-0 left-3 right-3 h-[1.5px] rounded-full bg-(--brand-rose)" />
                    ) : (
                      <motion.span
                        layoutId="marketing-nav-active"
                        className="absolute bottom-0 left-3 right-3 h-[1.5px] rounded-full bg-(--brand-rose)"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )
                  ) : (
                    <span className="absolute bottom-0 left-3 right-3 h-[1.5px] origin-left scale-x-0 rounded-full bg-(--brand-rose) transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:scale-x-100 motion-reduce:hidden" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => toggleTheme(e)}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            className="min-h-9 min-w-9 inline-flex items-center justify-center rounded-lg text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-rose)"
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>
          <Button variant="ghost" size="sm" asChild>
            <Link href="/login/">Sign in</Link>
          </Button>
          <Button variant="default" size="sm" asChild>
            <Link href="/register/">Get started free</Link>
          </Button>
        </div>

        {/* Mobile toggle */}
        <button
          ref={hamburgerRef}
          className="md:hidden p-2 rounded-lg text-(--text-secondary) hover:bg-(--bg-elevated)"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-menu"
            ref={mobileMenuRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            tabIndex={-1}
            initial={false}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden overflow-hidden bg-(--bg-surface) border-b border-(--border-default)"
          >
            <div className="px-4 py-4 flex flex-col gap-1">
              {NAV_LINKS.map((link) => {
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    aria-current={isActive ? "page" : undefined}
                    className={cn(
                      "px-3 py-2.5 rounded-lg text-sm font-medium",
                      isActive
                        ? "text-(--brand-rose) bg-(--brand-rose-muted)"
                        : "text-(--text-secondary)"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <button
                type="button"
                onClick={(e) => toggleTheme(e)}
                aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm font-medium text-(--text-secondary)"
              >
                {isDark ? <Sun size={16} /> : <Moon size={16} />}
                <span>{isDark ? "Light mode" : "Dark mode"}</span>
              </button>
              <hr className="my-2 border-(--border-default)" />
              <Link
                href="/login/"
                className="px-3 py-2.5 rounded-lg text-sm font-medium text-(--text-secondary)"
              >
                Sign in
              </Link>
              <Button variant="default" className="mt-1 w-full" asChild>
                <Link href="/register/">Get started free</Link>
              </Button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
