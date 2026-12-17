"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Menu, X, Trophy, Sun, Moon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/providers";
import { useViewTransition } from "@/lib/animations/use-view-transition";
import { SITE_CONFIG, NAV_LINKS } from "@/lib/site-config";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();
  // After hoisting MotionConfig out of root Providers (CSS-first migration),
  // raw motion.* usage on the marketing surface no longer inherits a
  // reducedMotion="user" guard. The layoutId underline below is the only
  // motion.* on this navbar — gate it explicitly so the layout-magic
  // animation is suppressed when the user has prefers-reduced-motion on.
  const prefersReduced = useReducedMotion();

  // Close menu on click outside
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
        // Restore focus to the trigger so keyboard / AT users don't end up
        // on a removed menu element falling back to document.body.
        hamburgerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [menuOpen]);

  // Mobile menu focus trap via shared hook, with Escape to close.
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    hamburgerRef.current?.focus();
  }, []);
  useFocusTrap(mobileMenuRef, menuOpen);
  // Mark every sibling at every level from `navRef` up to <body> as inert +
  // aria-hidden while the mobile menu is open (WCAG 2.2 SC 4.1.2). Use
  // `navRef` (which contains BOTH the hamburger trigger and the mobile
  // menu) rather than `mobileMenuRef` so the trigger stays clickable —
  // otherwise the menu can only be dismissed via Escape or a menu link.
  useInertBackground(navRef, menuOpen);
  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [menuOpen, closeMenu]);

  // Close mobile menu on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: close menu on navigation
    setMenuOpen(false);
  }, [pathname]);

  const triggerViewTransition = useViewTransition();
  const toggleTheme = (e: React.MouseEvent) => {
    const next = resolvedTheme === "dark" ? "light" : "dark";
    triggerViewTransition(e, () => setTheme(next));
  };

  const scrollLandingToTop = () => {
    const lenis = (window as unknown as { __lenis?: { scrollTo: (target: number) => void } }).__lenis;
    if (lenis) lenis.scrollTo(0);
    else window.scrollTo({ top: 0 });
  };

  return (
    <header ref={navRef} className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-10 h-16 border-b border-(--border-primary) bg-(--bg-glass) backdrop-blur-2xl shadow-[0_1px_20px_var(--shadow-navbar)] pt-[env(safe-area-inset-top)]">
      {/* Logo */}
      <Link href="/" scroll className="flex items-center gap-2 shrink-0 group" onClick={scrollLandingToTop}>
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-(--brand-accent) shadow-[0_0_12px_var(--brand-glow)]">
          <Trophy className="h-4 w-4 text-white" strokeWidth={2.5} />
        </div>
        <span className="text-base font-bold tracking-tight">
          {SITE_CONFIG.name}<span className="text-(--brand-accent)">.</span>
        </span>
      </Link>

      {/* Desktop nav links — animated underline draw */}
      <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
        {NAV_LINKS.map((link) => {
          const isHash = link.href.startsWith("/#");
          const isActive = !isHash && pathname.startsWith(link.href);
          const Comp = isHash ? "a" : Link;
          return (
            <Comp
              key={link.href}
              href={link.href}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group/link relative px-3 py-1.5 text-sm transition-colors rounded-md",
                isActive
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              {link.label}
              {isActive ? (
                prefersReduced ? (
                  // Static underline when reduced-motion is on — no layoutId
                  // spring animation; visual indicator preserved.
                  <span className="absolute bottom-0 left-3 right-3 h-[1.5px] rounded-full bg-(--brand-accent)" />
                ) : (
                  <motion.span
                    layoutId="marketing-nav-active"
                    className="absolute bottom-0 left-3 right-3 h-[1.5px] rounded-full bg-(--brand-accent)"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  />
                )
              ) : (
                <span className="absolute bottom-0 left-3 right-3 h-[1.5px] origin-left scale-x-0 rounded-full bg-(--brand-accent) transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:scale-x-100 motion-reduce:hidden" />
              )}
            </Comp>
          );
        })}
      </nav>

      {/* Desktop actions */}
      <div className="hidden md:flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="min-h-11 min-w-11 flex items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.04] backdrop-blur-md text-muted-foreground transition-all hover:border-white/20 hover:bg-white/[0.08] hover:text-foreground hover:shadow-[0_0_12px_var(--brand-glow)]"
          aria-label="Toggle theme"
          aria-pressed={resolvedTheme === "dark"}
        >
          {resolvedTheme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/login/">Sign in</Link>
        </Button>
        <Button size="sm" asChild>
          <Link href="/register/">Get started free</Link>
        </Button>
      </div>

      {/* Mobile hamburger */}
      <button
        ref={hamburgerRef}
        className="md:hidden h-11 w-11 flex items-center justify-center rounded-md hover:bg-(--hover-bg) transition-colors"
        onClick={() => setMenuOpen((v) => !v)}
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        aria-controls="mobile-menu"
      >
        {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
      </button>

      {/* Mobile menu — CSS transition, no Motion (motion/react) */}
      <div
        id="mobile-menu"
        ref={mobileMenuRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation"
        tabIndex={-1}
        className={cn(
          "absolute top-full left-0 right-0 border-b border-(--border-primary) bg-(--bg-deep) px-6 pb-6 pt-4 md:hidden shadow-xl transition-all duration-200 ease-out",
          menuOpen ? "opacity-100 translate-y-0 pointer-events-auto" : "opacity-0 -translate-y-2 pointer-events-none"
        )}
        aria-hidden={!menuOpen}
        inert={!menuOpen}
      >
        <nav className="flex flex-col gap-1">
          {NAV_LINKS.map((link) => {
            const isHash = link.href.startsWith("/#");
            const isActive = !isHash && pathname.startsWith(link.href);
            const Tag = isHash ? "a" : Link;
            return (
              <Tag
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "px-3 py-2.5 text-sm rounded-md hover:bg-(--hover-bg) transition-colors",
                  isActive && "text-(--brand-accent)"
                )}
              >
                {link.label}
              </Tag>
            );
          })}
          <div className="mt-4 flex flex-col gap-2">
            <button
              onClick={(e) => { toggleTheme(e); setMenuOpen(false); }}
              className="flex items-center gap-3 px-3 py-2.5 text-sm rounded-md text-muted-foreground hover:text-foreground hover:bg-(--hover-bg) transition-colors"
              aria-label={resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
            </button>
            <Button variant="ghost" className="justify-start" asChild>
              <Link href="/login/" onClick={() => setMenuOpen(false)}>Sign in</Link>
            </Button>
            <Button className="justify-center" asChild>
              <Link href="/register/" onClick={() => setMenuOpen(false)}>Get started free</Link>
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
