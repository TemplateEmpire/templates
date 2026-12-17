"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Menu, X, GraduationCap } from "lucide-react";
import { NAV_LINKS } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const navRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  // Close mobile menu on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: close menu on navigation
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close menu on click outside
  useEffect(() => {
    if (!open) return;
    const handler = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpen(false);
        // Restore focus to the trigger so keyboard / AT users don't end up
        // on a removed menu element falling back to document.body.
        hamburgerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [open]);

  // Mobile menu focus trap via shared hook, with Escape to close.
  const closeMenu = useCallback(() => {
    setOpen(false);
    hamburgerRef.current?.focus();
  }, []);
  useFocusTrap(mobileMenuRef, open);
  // Anchor inert to the dialog panel (not the whole header) so siblings of
  // the dialog INSIDE the header — logo, desktop nav, CTAs — are marked
  // inert + aria-hidden alongside `aria-modal="true"`. Exempt the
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
      ref={navRef}
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-300 pt-[env(safe-area-inset-top)]",
        scrolled
          ? "bg-(--bg-surface)/95 backdrop-blur-md border-b border-(--border-default) shadow-sm"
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
          className="flex items-center gap-2 font-bold text-xl text-(--text-primary) hover:text-(--brand-accent-text) transition-colors"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-(--brand-indigo) text-white">
            <GraduationCap className="h-4 w-4" aria-hidden />
          </span>
          Ascend
        </Link>

        {/* Desktop links */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group/link relative px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "text-(--brand-accent-text) bg-(--brand-indigo-muted)"
                      : "text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)",
                  )}
                >
                  {link.label}
                  {isActive ? (
                    prefersReduced ? (
                      <span className="absolute bottom-0 left-3 right-3 h-[1.5px] rounded-full bg-(--brand-indigo)" />
                    ) : (
                      <motion.span
                        layoutId="marketing-nav-active"
                        className="absolute bottom-0 left-3 right-3 h-[1.5px] rounded-full bg-(--brand-indigo)"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )
                  ) : (
                    <span className="absolute bottom-0 left-3 right-3 h-[1.5px] origin-left scale-x-0 rounded-full bg-(--brand-indigo) transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:scale-x-100 motion-reduce:hidden" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-3">
          <Button asChild variant="ghost" size="sm">
            <Link href="/login/">Sign in</Link>
          </Button>
          <Button asChild size="sm">
            <Link href="/register/">Start free trial</Link>
          </Button>
        </div>

        {/* Mobile toggle */}
        <button
          ref={hamburgerRef}
          className="md:hidden rounded-md p-2 text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) transition-colors"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {/* Mobile menu — always rendered (for transitions), absolute-positioned
          so it doesn't add height to the fixed header when closed. */}
      <div
        id="mobile-menu"
        ref={mobileMenuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        tabIndex={-1}
        className={cn(
          "md:hidden absolute left-0 right-0 top-full border-t border-(--border-default) bg-(--bg-surface) px-4 pb-4 pt-2 transition-all duration-200 ease-out",
          open ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-2 pointer-events-none",
        )}
        aria-hidden={!open}
        inert={!open}
      >
        <ul className="flex flex-col gap-1">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setOpen(false)}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "flex px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "text-(--brand-accent-text) bg-(--brand-indigo-muted)"
                      : "text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)",
                  )}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="mt-4 flex flex-col gap-2">
          <Button asChild variant="outline" className="w-full">
            <Link href="/login/" onClick={() => setOpen(false)}>Sign in</Link>
          </Button>
          <Button asChild className="w-full">
            <Link href="/register/" onClick={() => setOpen(false)}>Start free trial</Link>
          </Button>
        </div>
      </div>
    </header>
  );
}
