"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Menu, X, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import ThemeSlider from "@/components/layout/theme-slider";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/site";
import { cn } from "@/lib/utils";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const prefersReduced = useReducedMotion();
  const mobileMenuRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  // Close mobile menu on route change — suppress set-state-in-effect since this
  // is intentional synchronisation with router state, not an async side-effect

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMobileOpen(false); }, [pathname]);

  // Mobile menu focus trap via shared hook, with Escape to close.
  const closeMenu = useCallback(() => {
    setMobileOpen(false);
    hamburgerRef.current?.focus();
  }, []);
  useFocusTrap(mobileMenuRef, mobileOpen);
  // Anchor inert to the dialog panel (not the wrapperRef containing the
  // whole header) so siblings of the dialog INSIDE the header — logo,
  // desktop nav, theme slider — are marked inert + aria-hidden alongside
  // `aria-modal="true"`. Exempt the hamburger so the trigger stays
  // clickable for touch / mouse dismissal.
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

  return (
    <div>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-30 transition-all duration-300 pt-[env(safe-area-inset-top)]",
          scrolled
            ? "border-b backdrop-blur-xl"
            : "border-b border-transparent",
        )}
        style={
          scrolled
            ? { backgroundColor: "var(--surface-scrim-90)", borderColor: "var(--scrim-white-08)" }
            : {}
        }
      >
        <nav aria-label="Primary" className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2.5 text-base font-semibold tracking-tight hover:opacity-90 transition-opacity"
            style={{ color: "var(--text-primary)" }}
          >
            <div
              className="flex h-8 w-8 items-center justify-center rounded-lg"
              style={{ backgroundColor: "var(--brand-accent)", color: "var(--on-accent)" }}
            >
              <Building2 size={16} strokeWidth={2.5} />
            </div>
            <span className="font-display">{SITE_CONFIG.name}</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-1">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === link.href.split("#")[0];
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={isActive ? "page" : undefined}
                  className={cn(
                    "group/link relative px-4 py-2 min-h-[44px] inline-flex items-center rounded-lg text-sm font-medium transition-colors duration-150",
                    isActive
                      ? "text-[var(--text-primary)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]",
                  )}
                >
                  {link.label}
                  {isActive ? (
                    prefersReduced ? (
                      <span className="absolute bottom-0 left-4 right-4 h-[1.5px] rounded-full bg-[var(--brand-accent)]" />
                    ) : (
                      <motion.span
                        layoutId="marketing-nav-active"
                        className="absolute bottom-0 left-4 right-4 h-[1.5px] rounded-full bg-[var(--brand-accent)]"
                        transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      />
                    )
                  ) : (
                    <span className="absolute bottom-0 left-4 right-4 h-[1.5px] origin-left scale-x-0 rounded-full bg-[var(--brand-accent)] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/link:scale-x-100 motion-reduce:hidden" />
                  )}
                </Link>
              );
            })}
          </div>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <ThemeSlider />
            <Link href="/login/">
              <Button variant="ghost" size="sm" className="min-h-[44px] px-3">
                Sign in
              </Button>
            </Link>
            <Link href="/register/">
              <Button size="sm">Get started</Button>
            </Link>
          </div>

          {/* Mobile controls */}
          <div className="flex md:hidden items-center gap-2">
            <ThemeSlider />
            <button
              ref={hamburgerRef}
              onClick={() => setMobileOpen((v) => !v)}
              className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
            >
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile menu — z-40 per z-index hierarchy */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            {/* Backdrop — z-30 */}
            <motion.div
              key="backdrop"
              initial={false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-30 md:hidden"
              style={{ backgroundColor: "var(--scrim-black-60)" }}
              onClick={closeMenu}
              aria-hidden="true"
            />
            {/* Panel — z-40 */}
            <motion.div
              key="panel"
              id="mobile-menu"
              ref={mobileMenuRef}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              tabIndex={-1}
              initial={false}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 28, stiffness: 260 }}
              className="fixed top-0 right-0 bottom-0 z-40 w-72 flex flex-col p-6 md:hidden"
              style={{
                backgroundColor: "var(--bg-surface)",
                borderLeftWidth: "1px",
                borderLeftStyle: "solid",
                borderLeftColor: "var(--scrim-white-08)",
              }}
            >
              <div className="flex items-center justify-between mb-8">
                <span
                  className="font-display font-semibold text-base"
                  style={{ color: "var(--text-primary)" }}
                >
                  {SITE_CONFIG.name}
                </span>
                <button
                  onClick={closeMenu}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)] transition-colors"
                  aria-label="Close menu"
                >
                  <X size={16} />
                </button>
              </div>

              <nav aria-label="Mobile" className="flex flex-col gap-1 flex-1">
                {NAV_LINKS.map((link) => {
                  const isActive = pathname === link.href.split("#")[0];
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={isActive ? "page" : undefined}
                      className={cn(
                        "px-4 py-3 rounded-lg text-sm font-medium transition-colors",
                        isActive
                          ? "text-[var(--text-primary)] bg-[var(--bg-elevated)]"
                          : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]",
                      )}
                    >
                      {link.label}
                    </Link>
                  );
                })}
              </nav>

              <div className="flex flex-col gap-3 pt-6 border-t" style={{ borderColor: "var(--scrim-white-08)" }}>
                <Link href="/login/" className="block">
                  <Button variant="outline" className="w-full" size="sm">
                    Sign in
                  </Button>
                </Link>
                <Link href="/register/" className="block">
                  <Button className="w-full" size="sm">
                    Get started
                  </Button>
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
