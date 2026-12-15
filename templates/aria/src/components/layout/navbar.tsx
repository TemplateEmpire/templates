"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { Menu, X, Zap, Sun, Moon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isMotionEnabled } from "@/hooks/use-motion-preference";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/providers";
import { useViewTransition } from "@/lib/animations/use-view-transition";
import { SITE_CONFIG } from "@/lib/site-config";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

const NAV_LINKS = [
  { href: "/pricing/", label: "Pricing" },
  { href: "/about/", label: "About" },
  { href: "/blog/", label: "Blog" },
] as const;

export function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const { resolvedTheme, setTheme } = useTheme();
  const pathname = usePathname();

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
  // Mark every sibling at every level from `mobileMenuRef` up to <body> as
  // inert + aria-hidden while the mobile menu is open (WCAG 2.2 SC 4.1.2).
  // Anchor to the mobile menu (the dialog scope) rather than the whole
  // header; otherwise siblings of the dialog INSIDE the header (logo,
  // desktop nav, theme button) remain in the accessibility tree alongside
  // `aria-modal="true"`. Exempt the hamburger so the trigger stays
  // clickable for touch / mouse dismissal.
  useInertBackground(mobileMenuRef, menuOpen, [hamburgerRef]);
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

  return (
    <header ref={navRef} className="fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-10 h-16 pt-[env(safe-area-inset-top)] border-b border-(--border-primary) bg-(--bg-glass) backdrop-blur-2xl shadow-[0_1px_20px_var(--shadow-navbar)]">
      {/* Logo */}
      {/* Native scroll now that Lenis is gone. `behavior` follows the user's
          motion preference rather than always smooth-scrolling: someone who has
          asked for reduced motion should get an instant jump. */}
      <Link
        href="/"
        prefetch={false}
        scroll
        className="flex items-center gap-2 shrink-0 group"
        onClick={() => {
          // isMotionEnabled folds in the OS query, the kit's own persisted
          // toggle and the mobile breakpoint. Reading the media query alone
          // would smooth-scroll for someone who disabled motion in-app, which
          // the accessibility page promises not to do.
          window.scrollTo({ top: 0, behavior: isMotionEnabled() ? "smooth" : "auto" });
        }}
      >
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-(--brand-accent) shadow-[0_0_12px_var(--brand-glow)]">
          <Zap className="h-4 w-4 text-brand-accent-foreground" strokeWidth={2.5} />
        </div>
        <span className="font-display text-base font-bold tracking-tight">
          {SITE_CONFIG.name}<span className="text-(--brand-accent-text)">.</span>
        </span>
      </Link>

      {/* Desktop nav links: animated underline draw */}
      <nav aria-label="Primary" className="hidden md:flex items-center gap-1">
        {NAV_LINKS.map((link) => {
          const isActive = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              prefetch={false}
              aria-current={isActive ? "page" : undefined}
              className={cn(
                "group/link relative px-3 py-1.5 text-sm transition-colors rounded-md",
                isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              )}
            >
              {link.label}
              <span
                className={cn(
                  "absolute bottom-0 left-3 right-3 h-[1.5px] origin-left bg-(--brand-accent) transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isActive ? "scale-x-100" : "scale-x-0 group-hover/link:scale-x-100"
                )}
              />
            </Link>
          );
        })}
      </nav>

      {/* Desktop actions */}
      <div className="hidden md:flex items-center gap-3">
        <button
          onClick={toggleTheme}
          className="min-h-11 min-w-11 flex items-center justify-center rounded-lg border border-(--glass-8) bg-(--glass-5) backdrop-blur-md text-muted-foreground transition-all hover:border-(--glass-20) hover:bg-(--glass-8) hover:text-foreground hover:shadow-[0_0_12px_var(--brand-glow)]"
          aria-label={resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
        >
          {resolvedTheme === "dark" ? (
            <Sun className="h-4 w-4" />
          ) : (
            <Moon className="h-4 w-4" />
          )}
        </button>
        <Button variant="ghost" size="sm" asChild>
          <Link href="/login/" prefetch={false}>Sign in</Link>
        </Button>
        <Button size="sm" asChild>
          <Link href="/register/" prefetch={false}>Get started free</Link>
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

      <noscript>
        <nav className="absolute top-full left-0 right-0 border-b border-(--border-primary) bg-(--bg-deep) px-6 py-4 md:hidden shadow-xl">
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => (
              // This menu only shows without JavaScript, so a plain link is right.
              // eslint-disable-next-line @next/next/no-html-link-for-pages
              <a
                key={link.href}
                href={link.href}
                className="flex min-h-11 items-center rounded-md px-3 text-sm text-muted-foreground hover:text-foreground"
              >
                {link.label}
              </a>
            ))}
            <a
              href="/login/"
              className="flex min-h-11 items-center rounded-md px-3 text-sm text-muted-foreground hover:text-foreground"
            >
              Sign in
            </a>
            <a
              href="/register/"
              className="mt-2 inline-flex min-h-11 items-center justify-center rounded-md bg-(--brand-accent) px-4 text-sm font-medium text-brand-accent-foreground"
            >
              Get started free
            </a>
          </div>
        </nav>
      </noscript>

      {/* Mobile menu: CSS transition, no Motion (motion/react) */}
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
            const isActive = pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                onClick={() => setMenuOpen(false)}
                aria-current={isActive ? "page" : undefined}
                className={cn(
                  "flex min-h-11 items-center px-3 text-sm rounded-md hover:bg-(--hover-bg) transition-colors",
                  isActive && "text-(--brand-accent-text)"
                )}
              >
                {link.label}
              </Link>
            );
          })}
          <div className="mt-4 flex flex-col gap-2">
            <button
              onClick={(e) => { toggleTheme(e); setMenuOpen(false); }}
              className="flex min-h-11 items-center gap-3 px-3 text-sm rounded-md text-muted-foreground hover:text-foreground hover:bg-(--hover-bg) transition-colors"
              aria-label={resolvedTheme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            >
              {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              {resolvedTheme === "dark" ? "Light mode" : "Dark mode"}
            </button>
            <Button variant="ghost" className="justify-start" asChild>
              <Link href="/login/" prefetch={false} onClick={() => setMenuOpen(false)}>Sign in</Link>
            </Button>
            <Button className="justify-center" asChild>
              <Link href="/register/" prefetch={false} onClick={() => setMenuOpen(false)}>Get started free</Link>
            </Button>
          </div>
        </nav>
      </div>
    </header>
  );
}
