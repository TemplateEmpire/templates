"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, Sun, Moon, Leaf } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useTheme } from "@/components/providers";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/config/site";

const NAV_LINKS = [
  { label: "Product", href: "/docs/" },
  { label: "Solutions", href: "/solutions/enterprise/" },
  { label: "Pricing", href: "/pricing/" },
  { label: "Blog", href: "/blog/" },
  { label: "About", href: "/about/" },
] as const;

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const navRef = useRef<HTMLElement>(null);
  const mobilePanelRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  useFocusTrap(mobilePanelRef, mobileOpen);
  // Mark every sibling at every level from `navRef` up to <body> as inert +
  // aria-hidden while the mobile menu is open (WCAG 2.2 SC 4.1.2). Use
  // `navRef` (which contains BOTH the hamburger trigger and the mobile
  // menu) rather than `mobilePanelRef` so the trigger stays clickable —
  // otherwise the menu can only be dismissed via Escape or a menu link.
  useInertBackground(navRef, mobileOpen);

  // Close mobile menu on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Intentional: close mobile menu when user navigates
    setMobileOpen(false);
  }, [pathname]);

  // Close mobile menu on Escape — return focus to the hamburger trigger so
  // keyboard / AT users don't end up on a removed element falling back to
  // document.body (WCAG 2.4.3 Focus Order).
  const closeMobile = useCallback(() => {
    setMobileOpen(false);
    hamburgerRef.current?.focus();
  }, []);
  useEffect(() => {
    if (!mobileOpen) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeMobile();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen, closeMobile]);

  // Close mobile menu on outside click — restore focus to the trigger.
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

  // Lock body scroll while mobile drawer open — prevents background scroll leaking
  // and matches aria-modal="true" contract on the drawer.
  useEffect(() => {
    if (!mobileOpen) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = original;
    };
  }, [mobileOpen]);

  return (
    <header ref={navRef} className="sticky top-0 z-50 border-b border-border/50 bg-background/90 backdrop-blur-2xl backdrop-saturate-150 pt-[env(safe-area-inset-top)]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center justify-between">
          {/* Logo */}
          <Link href="/" prefetch={false} className="flex items-center gap-2 font-bold text-lg">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <Leaf className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="text-foreground">{SITE_CONFIG.name}</span>
          </Link>

          {/* Desktop nav */}
          <nav aria-label="Primary" className="hidden md:flex items-center gap-6">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                aria-current={pathname === link.href ? "page" : undefined}
                className={cn(
                  "py-1 text-sm transition-colors hover:text-foreground",
                  pathname === link.href
                    ? "text-foreground font-semibold"
                    : "font-medium text-muted-foreground",
                )}
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-3">
            <button
              onClick={(e) => toggleTheme(e)}
              aria-label="Toggle theme"
              className="flex min-h-11 min-w-11 h-9 w-9 items-center justify-center rounded-lg border border-foreground/[0.08] bg-foreground/[0.04] backdrop-blur-md text-muted-foreground transition-all hover:border-foreground/20 hover:bg-foreground/[0.08] hover:text-foreground hover:shadow-[0_0_12px_color-mix(in_srgb,var(--primary)_30%,transparent)]"
            >
              {theme === "light" ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </button>
            <div className="hidden md:flex items-center gap-2">
              <Button variant="ghost" size="sm" asChild>
                <Link href="/login/" prefetch={false}>Sign in</Link>
              </Button>
              <Button size="sm" asChild>
                <Link href="/register/" prefetch={false}>Start free</Link>
              </Button>
            </div>
            <button
              ref={hamburgerRef}
              className="md:hidden flex min-h-11 min-w-11 h-9 w-9 items-center justify-center rounded-lg border border-border"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              {mobileOpen ? (
                <X className="h-4 w-4" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu — plain conditional render (no Motion).
          Removes motion/react from every route's shared chunk (the SiteHeader
          is on every marketing + legal + auth + dashboard page). The menu
          open/close animation was costing every mobile visitor ~100 KB of
          Motion bundle for a 200 ms height tween that prefers-reduced-motion
          users already opted out of. */}
      {mobileOpen && (
        <div
          id="mobile-menu"
          ref={mobilePanelRef}
          className="md:hidden overflow-hidden border-t border-border/50 bg-background"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <nav className="flex flex-col px-4 py-4 gap-1">
              {NAV_LINKS.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={false}
                  aria-current={pathname === link.href ? "page" : undefined}
                  className={cn(
                    "rounded-lg px-3 py-2.5 text-sm transition-colors hover:bg-accent hover:text-foreground",
                    pathname === link.href
                      ? "text-foreground font-semibold bg-accent"
                      : "font-medium text-muted-foreground",
                  )}
                  onClick={() => setMobileOpen(false)}
                >
                  {link.label}
                </Link>
              ))}
              <div className={cn("flex flex-col gap-2 mt-3 pt-3 border-t border-border/50")}>
                <Button variant="outline" asChild>
                  <Link href="/login/" prefetch={false} onClick={() => setMobileOpen(false)}>
                    Sign in
                  </Link>
                </Button>
                <Button asChild>
                  <Link href="/register/" prefetch={false} onClick={() => setMobileOpen(false)}>
                    Start free
                  </Link>
                </Button>
              </div>
            </nav>
        </div>
      )}
    </header>
  );
}