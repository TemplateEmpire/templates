/* DEMO_CONTENT - status pill and brand name. Replace before publishing. */
"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Activity, Menu, Terminal, X } from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { SITE_CONFIG } from "@/lib/site-config";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";
import { SiteHeaderMobileMenu } from "@/components/layout/site-header-mobile-menu";
import { IS_DEMO } from "@/lib/demo";

const NAV_LINKS = [
  { href: "/pricing/", label: "Pricing" },
  { href: "/docs/", label: "Docs" },
  { href: "/blog/", label: "Blog" },
  { href: "/status/", label: "Status" },
] as const;

export function SiteHeader() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
    hamburgerRef.current?.focus();
  }, []);

  /* Click-outside close (pointerdown) */
  useEffect(() => {
    if (!mobileOpen) return;

    function onPointerDown(e: PointerEvent) {
      if (
        menuRef.current &&
        !menuRef.current.contains(e.target as Node) &&
        hamburgerRef.current &&
        !hamburgerRef.current.contains(e.target as Node)
      ) {
        closeMobileMenu();
      }
    }

    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [mobileOpen, closeMobileMenu]);

  /* Focus trap via shared hook */
  useFocusTrap(menuRef, mobileOpen);

  /* Inert background while open so screen-reader and keyboard focus stay in
     the dialog. A close button is rendered inside the dialog, so the header
     trigger can be inert with the rest of the background. */
  useInertBackground(menuRef, mobileOpen);

  /* Escape close */
  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") closeMobileMenu();
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, closeMobileMenu]);

  /* Close mobile menu on route change */
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- Intentional: close menu on navigation
    setMobileOpen(false);
  }, [pathname]);

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--border-primary)] bg-[var(--bg-deep)]/90 backdrop-blur-xl pt-[env(safe-area-inset-top)]">
      <div className="mx-auto flex min-h-16 max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            scroll
            className="flex items-center gap-3 text-[var(--text-primary)]"
            onClick={() => window.scrollTo({ top: 0 })}
          >
            <span className="flex h-10 w-10 items-center justify-center rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/80 shadow-[0_0_24px_var(--brand-glow)]">
              <Terminal aria-hidden="true" className="h-5 w-5 text-[var(--brand-accent)]" />
            </span>
            <span>
              <span className="block text-sm font-semibold tracking-tight">{SITE_CONFIG.name}</span>
              <span className="block text-[10px] font-medium uppercase tracking-[0.22em] text-[var(--text-tertiary)]">
                {SITE_CONFIG.tagline}
              </span>
            </span>
          </Link>

          {/* DEMO: the status pill below is illustrative. Replace the copy or
              wire it to a real status feed before launch. */}
          <span className="hidden items-center gap-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)]/70 px-3 py-1.5 font-mono text-[11px] text-[var(--text-secondary)] lg:inline-flex">
            <Activity className="h-3.5 w-3.5 text-[var(--status-success)]" aria-hidden="true" />
            99.97% uptime
          </span>
        </div>

        <nav aria-label="Primary" className="hidden items-center gap-1 rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)]/70 p-1 backdrop-blur-xl md:flex">
          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "relative rounded-full px-3.5 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
                  active ? "text-[var(--text-primary)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="site-header-active"
                    className="absolute inset-0 rounded-full border border-[var(--border-glow)] bg-[var(--bg-deep)] shadow-[0_0_16px_var(--brand-glow)]"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <Link
            href="/login/"
            className="text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)] rounded-full px-2 py-1"
          >
            Sign in
          </Link>
          <Link
            href={IS_DEMO ? "/dashboard/" : "/register/"}
            className="rounded-full bg-[var(--brand-accent)] px-4 py-2 text-sm font-medium text-[var(--bg-deep)] transition-all hover:bg-[var(--brand-accent-hover)] hover:shadow-[0_0_24px_var(--brand-glow-strong)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
          >
            {IS_DEMO ? "Live Demo" : "Get started"}
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            ref={hamburgerRef}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/80 text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
            onClick={() => (mobileOpen ? closeMobileMenu() : setMobileOpen(true))}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-menu"
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && <SiteHeaderMobileMenu menuRef={menuRef} navLinks={NAV_LINKS} pathname={pathname} onClose={closeMobileMenu} />}
    </header>
  );
}
