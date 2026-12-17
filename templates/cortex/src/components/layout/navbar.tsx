"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { useCallback, useEffect, useRef, useState } from "react";
import { Menu, Moon, Sun, X, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/site";
import { useTheme } from "@/components/providers";
import { cn } from "@/lib/utils";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  // Marketing routes don't ship a MotionConfig wrapper, so gate the mobile
  // menu's mount/unmount animation on the user's motion preference here.
  const prefersReduced = useReducedMotion();
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  useFocusTrap(panelRef, mobileOpen);
  // Anchor inert to the dialog panel (not the whole header) so siblings of
  // the dialog INSIDE the header — logo, desktop nav, theme toggle — are
  // marked inert + aria-hidden alongside `aria-modal="true"`. Exempt the
  // hamburger so the trigger stays clickable for touch / mouse dismissal.
  useInertBackground(panelRef, mobileOpen, [hamburgerRef]);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration guard
  useEffect(() => setMounted(true), []);
  const isDark = resolvedTheme === "dark";

  /* Close mobile menu on Escape. Focus restoration is handled by
     useFocusTrap's cleanup (it captured the hamburger as
     document.activeElement when the menu opened), so we don't call
     .focus() here — synchronously moving focus while aria-modal is still
     true causes a brief focus-outside-dialog flicker. */
  const closeMobileMenu = useCallback(() => {
    setMobileOpen(false);
  }, []);
  useEffect(() => {
    if (!mobileOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeMobileMenu();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [mobileOpen, closeMobileMenu]);

  return (
    <header ref={navRef} className="sticky top-0 z-50 border-b border-(--border-default) bg-(--bg-deep)/80 backdrop-blur-md pt-[env(safe-area-inset-top)]">
      <nav
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-semibold text-(--text-primary)">
          <span className="flex items-center justify-center w-7 h-7 rounded-md bg-(--brand-violet-muted) border border-(--border-accent)">
            <Zap className="w-3.5 h-3.5 text-(--brand-violet)" aria-hidden="true" />
          </span>
          <span className="text-sm tracking-tight">{SITE_CONFIG.name}</span>
          <span className="hidden sm:inline text-xs font-mono text-(--text-tertiary) border border-(--border-default) px-1.5 py-0.5 rounded">
            beta
          </span>
        </Link>

        {/* Desktop nav */}
        <ul className="hidden md:flex items-center gap-1">
          {NAV_LINKS.map(({ href, label }) => {
            const active = pathname === href || pathname === href.replace(/\/$/, "");
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "group/link relative px-3 py-1.5 text-sm rounded-md transition-colors",
                    active
                      ? "text-(--text-primary) bg-(--bg-elevated)"
                      : "text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)"
                  )}
                >
                  {label}
                  {active ? (
                    prefersReduced ? (
                      <span className="absolute bottom-0 left-3 right-3 h-[1.5px] rounded-full bg-(--brand-violet)" />
                    ) : (
                      <motion.span
                        layoutId="marketing-nav-active"
                        className="absolute bottom-0 left-3 right-3 h-[1.5px] rounded-full bg-(--brand-violet)"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )
                  ) : (
                    <span className="absolute bottom-0 left-3 right-3 h-[1.5px] origin-left scale-x-0 rounded-full bg-(--brand-violet) transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:scale-x-100 motion-reduce:hidden" />
                  )}
                </Link>
              </li>
            );
          })}
        </ul>

        {/* Desktop CTA */}
        <div className="hidden md:flex items-center gap-2">
          <button
            role="switch"
            aria-checked={isDark}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={(e) => setTheme(isDark ? "light" : "dark", e)}
            className={cn(
              "relative inline-flex h-7 w-[52px] shrink-0 items-center rounded-full border transition-colors duration-200",
              isDark
                ? "border-(--border-accent) bg-(--bg-elevated)"
                : "border-(--border-default) bg-(--bg-elevated)",
            )}
          >
            <span
              className={cn(
                "pointer-events-none flex h-5 w-5 items-center justify-center rounded-full shadow-sm transition-transform duration-200",
                isDark
                  ? "translate-x-[26px] bg-(--brand-violet)"
                  : "translate-x-[3px] bg-(--brand-amber)",
              )}
            >
              {mounted && (
                isDark
                  ? <Moon className="h-3 w-3 text-(--bg-deep)" />
                  : <Sun className="h-3 w-3 text-(--bg-deep)" />
              )}
            </span>
          </button>
          <Button asChild variant="ghost" size="sm">
<Link href="/login/">Sign in</Link>
</Button>
          <Button asChild size="sm">
<Link href="/register/">Get started →</Link>
</Button>
        </div>

        {/* Mobile toggle */}
        <button
          ref={hamburgerRef}
          className="md:hidden min-h-11 min-w-11 p-2 text-(--text-secondary) hover:text-(--text-primary) rounded-md"
          onClick={() => setMobileOpen(o => !o)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          aria-expanded={mobileOpen}
          aria-controls="mobile-menu"
        >
          {mobileOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            id="mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            tabIndex={-1}
            initial={prefersReduced ? false : { opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: -8 }}
            transition={prefersReduced ? { duration: 0 } : { duration: 0.15 }}
            className="md:hidden border-t border-(--border-default) bg-(--bg-deep) px-4 pb-4"
          >
            <ul className="flex flex-col gap-1 mt-3">
              {NAV_LINKS.map(({ href, label }) => {
                const active = pathname === href || pathname === href.replace(/\/$/, "");
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "block px-3 py-2 text-sm rounded-md transition-colors",
                        active
                          ? "text-(--text-primary) bg-(--bg-elevated)"
                          : "text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated)"
                      )}
                    >
                      {label}
                    </Link>
                  </li>
                );
              })}
            </ul>
            <div className="mt-3 flex flex-col gap-2">
              <Link href="/login/" onClick={() => setMobileOpen(false)}>
                <Button variant="secondary" size="default" className="w-full">Sign in</Button>
              </Link>
              <Link href="/register/" onClick={() => setMobileOpen(false)}>
                <Button size="default" className="w-full">Get started →</Button>
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
