"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X } from "lucide-react";
import { NAV_LINKS, SITE } from "@/lib/site";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { TransitionLink } from "@/components/ui/transition-link";
import { useInertBackground } from "@/hooks/use-inert-background";

/*
 * Header behaviour:
 *  - `view-transition-name: site-header` on the fixed bar keeps it pinned
 *    through page transitions (see globals.css `motif-page-in`).
 *  - Active-link highlight is a single motion pill animated via `layoutId`
 *    — it slides horizontally when the active link changes instead of
 *    snapping.
 *  - Desktop nav uses `TransitionLink` so clicks route through the radial
 *    view-transition. Logo uses plain `Link` (no transition on same-page
 *    re-navigations).
 */

const NAV_PILL_ID = "motif-nav-pill";

/** Focusable element selectors for the manual focus trap */
const FOCUSABLE_SELECTORS =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

export function Navbar() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  // Mark every sibling at every level from `drawerRef` up to <body> as
  // inert + aria-hidden while the mobile menu is open (WCAG 2.2 SC 4.1.2).
  // We don't exempt the hamburger here: the hook's `skip()` treats any
  // element that CONTAINS an exempt ref as exempt, which would leave the
  // entire <header> subtree (logo, etc.) interactive and visible to AT
  // alongside aria-modal="true". Instead, an in-drawer close button
  // (rendered below) carries the X dismiss affordance so the drawer
  // remains closable while the rest of the page is properly inert.
  useInertBackground(drawerRef, menuOpen);

  // Focus trap for mobile drawer (SC 2.4.3)
  useEffect(() => {
    if (!menuOpen) return;

    // Move focus into the drawer on open
    drawerRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const drawer = drawerRef.current;
      if (!drawer) return;

      const focusable = Array.from(
        drawer.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTORS),
      ).filter((el) => !el.closest("[aria-hidden]"));

      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (e.shiftKey) {
        if (document.activeElement === first) {
          e.preventDefault();
          last.focus();
        }
      } else {
        if (document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
        hamburgerRef.current?.focus();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  const isActive = (href: string) =>
    pathname === href || (href !== "/" && pathname.startsWith(href));

  return (
    <>
      <header
        className={cn(
          "fixed top-0 left-0 right-0 z-50 transition-all duration-300 pt-[env(safe-area-inset-top)]",
          // Border is always present — only its colour transitions. Without
          // an explicit border-colour in both states, `transition-all` would
          // interpolate from `currentColor` (white in dark mode) to the
          // subtle token, flashing as a thick white line on scroll.
          "border-b border-transparent",
          scrolled
            ? "bg-[var(--bg-base)]/90 backdrop-blur-md border-[var(--border-subtle)]"
            : "bg-transparent",
        )}
        style={{ viewTransitionName: "site-header" }}
      >
        <div className="mx-auto max-w-7xl px-5 md:px-8">
          <div className="flex h-16 items-center justify-between">
            {/* Logo — scrolls to top when already on the landing page */}
            <Link
              href="/"
              className="flex items-center gap-2 group"
              aria-label={`${SITE.name}: Home`}
              onClick={(event) => {
                if (pathname === "/") {
                  event.preventDefault();
                  const prefersReduced = globalThis.matchMedia?.(
                    "(prefers-reduced-motion: reduce)",
                  ).matches;
                  globalThis.scrollTo({
                    top: 0,
                    behavior: prefersReduced ? "auto" : "smooth",
                  });
                }
              }}
            >
              <span
                className="h-7 w-7 rounded-md flex items-center justify-center text-[var(--accent-foreground)] font-bold text-sm"
                style={{ backgroundColor: "var(--accent)" }}
              >
                M
              </span>
              <span
                className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] text-lg group-hover:text-[var(--accent-text)] transition-colors"
                style={{ letterSpacing: "var(--tracking-heading)" }}
              >
                {SITE.name}
              </span>
            </Link>

            {/* Desktop nav — sliding pill highlights active link */}
            <nav
              className="hidden md:flex items-center relative"
              aria-label="Main navigation"
            >
              {NAV_LINKS.map((link) => {
                const active = isActive(link.href);
                return (
                  <TransitionLink
                    key={link.href}
                    href={link.href}
                    className={cn(
                      "relative px-3.5 py-2 rounded-lg text-[length:var(--fs-sm)] font-medium transition-colors duration-150",
                      active
                        ? "text-[var(--accent-text)]"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]",
                    )}
                    aria-current={active ? "page" : undefined}
                  >
                    {active ? (
                      <motion.span
                        layoutId={NAV_PILL_ID}
                        className="absolute inset-0 rounded-lg"
                        style={{
                          backgroundColor: "var(--accent-subtle)",
                          borderWidth: "1px",
                          borderStyle: "solid",
                          borderColor: "var(--accent-border)",
                        }}
                        aria-hidden="true"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                          mass: 0.8,
                        }}
                      />
                    ) : null}
                    <span className="relative">{link.label}</span>
                  </TransitionLink>
                );
              })}
            </nav>

            {/* Desktop CTA */}
            <div className="hidden md:flex items-center gap-3">
              <ThemeToggle />
              <Button asChild size="sm">
                <TransitionLink
                  href="/contact/"
                  style={{ color: "var(--accent-foreground)" }}
                >
                  Start a project
                </TransitionLink>
              </Button>
            </div>

            {/* Mobile menu button — opens the drawer. While the drawer is
                open the <header> is inerted, so this control is
                non-interactive; the drawer's own close button (and
                Escape) handle dismissal. */}
            <button
              ref={hamburgerRef}
              className="md:hidden p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
              onClick={() => setMenuOpen(true)}
              aria-expanded={menuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile menu */}
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            ref={drawerRef}
            id="mobile-nav-drawer"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2 }}
            className={cn(
              "fixed inset-x-0 top-16 z-40 md:hidden",
              "bg-[var(--bg-base)] border-b border-[var(--border-subtle)]",
              "px-5 pb-5 pt-3",
            )}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Navigation menu"
          >
            <div className="flex justify-end mb-1">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  hamburgerRef.current?.focus();
                }}
                className="p-2 rounded-lg text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)] transition-colors"
                aria-label="Close menu"
              >
                <X size={20} />
              </button>
            </div>
            <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
              {NAV_LINKS.map((link) => (
                <TransitionLink
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-4 py-3 rounded-lg text-[length:var(--fs-base)] font-medium transition-colors",
                    isActive(link.href)
                      ? "text-[var(--accent-text)] bg-[var(--accent-subtle)]"
                      : "text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-surface)]",
                  )}
                  aria-current={isActive(link.href) ? "page" : undefined}
                >
                  {link.label}
                </TransitionLink>
              ))}
              <div className="flex flex-col gap-2 mt-4 pt-4 border-t border-[var(--border-subtle)]">
                <Button asChild className="w-full justify-center">
                  <TransitionLink
                    href="/contact/"
                    style={{ color: "var(--accent-foreground)" }}
                  >
                    Start a project
                  </TransitionLink>
                </Button>
              </div>
            </nav>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
