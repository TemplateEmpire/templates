"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, Sun, Moon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/providers";
import { Button } from "@/components/ui/button";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";
import { SITE_CONFIG } from "@/config/site";
import { Logo } from "@/components/ui/logo";

const NAV_LINKS = SITE_CONFIG.nav;


function ThemeToggle() {
  const { resolvedTheme, toggleTheme } = useTheme();
  return (
    <button
      onClick={(e) => toggleTheme(e)}
      className="min-h-11 min-w-11 rounded-full flex items-center justify-center text-(--muted-fg) hover:text-(--primary) transition-all duration-200 hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring)"
      aria-label={resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
    >
      {resolvedTheme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
    </button>
  );
}

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const mobilePanelRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  useFocusTrap(mobilePanelRef, mobileOpen);
  // Anchor inert to the dialog panel (not the whole header) so siblings of
  // the dialog INSIDE the header — logo, desktop nav, theme toggle — are
  // marked inert + aria-hidden alongside `aria-modal="true"`. Exempt the
  // hamburger so the trigger stays clickable for touch / mouse dismissal.
  useInertBackground(mobilePanelRef, mobileOpen, [hamburgerRef]);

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

  /* Scroll-aware navbar: transparent at scrollY=0 so the hero
     background extends seamlessly behind it (no visible header
     line). Adds blur + border once the user has scrolled past
     the first 12px. */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Escape key closes the mobile drawer */
  const closeMobile = useCallback(() => setMobileOpen(false), []);
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape" && mobileOpen) closeMobile();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [mobileOpen, closeMobile]);

  return (
    <header
      ref={navRef}
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-[background-color,backdrop-filter] duration-300 pt-[env(safe-area-inset-top)]",
        // Opaque chrome when the mobile drawer is open so menu content never
        // shows the page through it (the drawer is in-flow below this bar);
        // otherwise transparent at top, blurred once scrolled.
        mobileOpen
          ? "bg-(--bg)/95 backdrop-blur-md"
          : scrolled
            ? "bg-(--bg)/75 backdrop-blur-md"
            : "bg-transparent",
      )}
    >
      {/* Skip-to-content link lives once in app/layout.tsx (first in tab order,
          stack-agnostic) — no duplicate here (WCAG 2.4.1). */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Logo />
            {/* Platform-credibility chip — live status pulse linking to /status. */}
            <Link
              href="/status/"
              className="hidden lg:inline-flex items-center gap-2 ml-4 rounded-full border border-(--border) bg-(--card)/60 px-3 py-1 backdrop-blur-sm transition-colors hover:border-(--severity-success)/40"
            >
              <span className="relative flex h-1.5 w-1.5" aria-hidden="true">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-severity-success opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-severity-success" />
              </span>
              <span className="text-xs text-(--muted-fg)">All systems operational</span>
            </Link>
          </div>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1" aria-label="Main navigation">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname === link.href.replace(/\/$/, "");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative px-3 py-2 text-sm font-medium transition-colors duration-200",
                    active ? "text-(--primary)" : "text-(--muted-fg) hover:text-(--primary)"
                  )}
                >
                  {/* Sliding active pill — Motion's layout system
                      animates this between nav items when pathname
                      changes. Uses layoutId so the pill is shared across
                      all nav items: when the user clicks a different
                      link, Framer slides the pill to the new active
                      target instead of fading old/new. */}
                  {active && (
                    <motion.span
                      layoutId="nav-active-pill"
                      className="absolute inset-0 rounded-lg bg-(--muted) -z-10"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                      aria-hidden="true"
                    />
                  )}
                  <span className="relative">{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Desktop right actions */}
          <div className="hidden md:flex items-center gap-2">
            <ThemeToggle />
            <Link
              href="/login/"
              className="px-3 py-2 text-sm font-medium text-(--muted-fg) hover:text-(--primary) transition-colors duration-200"
            >
              Sign in
            </Link>
            <Button size="sm" className="hover:scale-[1.03] hover:shadow-[0_0_18px_var(--glow-primary)] transition-all duration-200" asChild>
              <Link href="/register/">Start free</Link>
            </Button>
          </div>

          {/* Mobile hamburger */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeToggle />
            <button
              ref={hamburgerRef}
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-expanded={mobileOpen}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              className="min-h-11 min-w-11 flex items-center justify-center text-(--muted-fg) hover:text-(--fg) transition-colors duration-200"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            ref={mobilePanelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            tabIndex={-1}
            initial={false}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.2 }}
            className="md:hidden border-t border-(--border) bg-(--bg)/95 backdrop-blur-md overflow-hidden"
          >
            <nav className="max-w-7xl mx-auto px-4 py-4 flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.href || pathname === link.href.replace(/\/$/, "");
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                      active
                        ? "text-(--fg) bg-(--muted)"
                        : "text-(--fg) hover:bg-(--muted)"
                    )}
                  >
                    {link.label}
                  </Link>
                );
              })}
              <div className="h-px bg-(--border) my-2" />
              <div className="flex flex-col gap-2 pt-1">
                <Button variant="secondary" asChild>
                  <Link href="/login/" onClick={() => setMobileOpen(false)}>Sign in</Link>
                </Button>
                <Button asChild>
                  <Link href="/register/" onClick={() => setMobileOpen(false)}>Start free</Link>
                </Button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
