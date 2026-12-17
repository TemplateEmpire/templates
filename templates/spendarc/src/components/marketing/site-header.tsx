"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Menu, X, Sun, Moon, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/providers";
import { cn } from "@/lib/utils";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";
import { SITE_CONFIG } from "@/config/site";

const NAV_LINKS = [
  { href: "/pricing/", label: "Pricing" },
  { href: "/docs/", label: "Docs" },
  { href: "/about/", label: "About" },
  { href: "/blog/", label: "Blog" },
  { href: "/contact/", label: "Contact" },
];

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  useFocusTrap(panelRef, mobileOpen);
  // Anchor inert to the dialog panel (not the whole header) so siblings of
  // the dialog INSIDE the header — logo, desktop nav, theme toggle — are
  // marked inert + aria-hidden alongside `aria-modal="true"`. Exempt the
  // hamburger so the trigger stays clickable for touch / mouse dismissal.
  useInertBackground(panelRef, mobileOpen, [hamburgerRef]);

  // Close mobile menu on route change
  // eslint-disable-next-line react-hooks/set-state-in-effect -- Intentional: close the drawer when the user navigates; the pathname change IS the signal.
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  /* Escape key closes mobile menu. Focus restoration to the hamburger
     trigger is handled by useFocusTrap's cleanup (it stored the trigger
     as document.activeElement when the menu opened), so closeMobile must
     NOT call .focus() — otherwise two restore paths fight for ordering. */
  const closeMobile = useCallback(() => {
    setMobileOpen(false);
  }, []);
  useEffect(() => {
    if (!mobileOpen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") closeMobile(); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [mobileOpen, closeMobile]);

  // Close on outside click. Note: with inert anchored to panelRef +
  // exempt hamburger, the rest of the page (siblings of the header and of
  // the panel) remains interactive, so pointerdown outside the header
  // still fires reliably. Focus restoration is handled by useFocusTrap.
  useEffect(() => {
    if (!mobileOpen) return;
    const handler = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMobileOpen(false);
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [mobileOpen]);

  return (
    <header ref={navRef} className="fixed top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-md pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-foreground">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg">{SITE_CONFIG.name}</span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Primary" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname === `${link.href}/` || pathname.startsWith(`${link.href}/`);
            return (
            <Link
              key={link.href}
              href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "group/link relative text-sm transition-colors hover:text-foreground",
                active ? "text-foreground font-medium" : "text-muted-foreground",
              )}
            >
              {link.label}
              {active ? (
                prefersReduced ? (
                  <span className="absolute bottom-0 left-0 right-0 h-[1.5px] rounded-full bg-primary" />
                ) : (
                  <motion.span
                    layoutId="marketing-nav-active"
                    className="absolute bottom-0 left-0 right-0 h-[1.5px] rounded-full bg-primary"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )
              ) : (
                <span className="absolute bottom-0 left-0 right-0 h-[1.5px] origin-left scale-x-0 rounded-full bg-primary transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:scale-x-100 motion-reduce:hidden" />
              )}
            </Link>
            );
          })}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <button
            onClick={(e) => toggleTheme(e)}
            aria-label="Toggle theme"
            className="min-h-11 min-w-11 flex items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link href="/login/">
            <Button variant="ghost" size="sm">Sign in</Button>
          </Link>
          <Link href="/dashboard/">
            <Button variant="outline" size="sm">Dashboard</Button>
          </Link>
          <Link href="/register/">
            <Button size="sm">Start free trial</Button>
          </Link>
        </div>

        {/* Mobile menu button */}
        <div className="flex items-center gap-2 md:hidden">
          <button
            onClick={(e) => toggleTheme(e)}
            aria-label="Toggle theme"
            className="min-h-11 min-w-11 flex items-center justify-center rounded-md text-muted-foreground"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <button
            ref={hamburgerRef}
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            aria-controls="mobile-menu"
            className="min-h-11 min-w-11 flex items-center justify-center rounded-md text-muted-foreground"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile drawer: a plain conditional render, so no animation code loads on every page. */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          tabIndex={-1}
          className="overflow-hidden border-t border-border bg-background md:hidden"
        >
            <nav className="flex flex-col gap-1 px-4 py-4">
              {NAV_LINKS.map((link) => {
                const active = pathname === link.href || pathname === `${link.href}/` || pathname.startsWith(`${link.href}/`);
                return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "rounded-md px-3 py-2 text-sm font-medium transition-colors hover:bg-secondary hover:text-foreground",
                    active ? "text-foreground bg-secondary" : "text-muted-foreground",
                  )}
                >
                  {link.label}
                </Link>
                );
              })}
              <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
                <Link href="/login/" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">Sign in</Button>
                </Link>
                <Link href="/dashboard/" onClick={() => setMobileOpen(false)}>
                  <Button variant="outline" size="sm" className="w-full">Dashboard</Button>
                </Link>
                <Link href="/register/" onClick={() => setMobileOpen(false)}>
                  <Button size="sm" className="w-full">Start free trial</Button>
                </Link>
              </div>
            </nav>
        </div>
      )}
    </header>
  );
}
