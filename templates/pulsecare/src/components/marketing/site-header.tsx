"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import { Menu, Moon, Sun, X } from "lucide-react";

import { brandWordmark, cn } from "@/lib/utils";
import { useTheme } from "@/components/providers";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";
import { SITE_CONFIG } from "@/config/site";

const NAV_LINKS = SITE_CONFIG.nav;
const WORDMARK = brandWordmark(SITE_CONFIG.name);

// NOTE: <main id="main-content"> is in app/page.tsx and sub-pages for the skip link target
export function SiteHeader() {
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const prefersReduced = !useMotionSafe();
  const headerRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  useFocusTrap(panelRef, isOpen);
  // Anchor inert to the dialog panel (not the whole header) so siblings of
  // the dialog INSIDE the header — logo, desktop nav, theme toggle — are
  // marked inert + aria-hidden alongside `aria-modal="true"`. Exempt the
  // hamburger so the trigger stays clickable for touch / mouse dismissal.
  useInertBackground(panelRef, isOpen, [hamburgerRef]);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMounted(true); }, []);

  /* Escape key closes mobile menu; restore focus to hamburger trigger */
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [isOpen]);

  /* Outside click closes mobile menu; restore focus to hamburger trigger */
  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
        hamburgerRef.current?.focus();
      }
    };
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [isOpen]);

  return (
    <>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:z-[100] focus:left-4 focus:top-4 focus:rounded-md focus:bg-background focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:ring-2 focus:ring-ring"
      >
        Skip to main content
      </a>
      <header ref={headerRef} className="sticky top-0 z-50 w-full border-b border-border/60 bg-background/80 backdrop-blur-md pt-[env(safe-area-inset-top)]">
      <nav
        className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Main navigation"
      >
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-foreground hover:opacity-80 transition-opacity"
          aria-label={`${SITE_CONFIG.name}: Home`}
        >
          <Image src="/logo.png" alt="" width={32} height={32} className="h-8" style={{ width: "auto" }} aria-hidden="true" loading="eager" priority />
          <span className="text-xl font-bold tracking-tight">
            {WORDMARK.lead}<span className="text-primary">{WORDMARK.accent}</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden md:flex items-center gap-1" role="list">
          {NAV_LINKS.map(({ label, href }) => {
            const active = pathname === href || pathname === `${href}/` || pathname.startsWith(`${href}/`);
            return (
              <Link
                key={label}
                href={href}
                role="listitem"
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-[var(--radius)] px-3 py-2 text-sm font-medium hover:text-foreground hover:bg-muted transition-colors",
                  active ? "text-foreground bg-muted" : "text-muted-foreground",
                )}
              >
                {label}
              </Link>
            );
          })}
        </div>

        {/* Desktop right */}
        <div className="hidden md:flex items-center gap-2">
          <button
              onClick={(e) => toggleTheme(e)}
              className="flex h-11 w-11 items-center justify-center rounded-[var(--radius)] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label={
                mounted && theme === "dark" ? "Switch to light mode" : "Switch to dark mode"
              }
            >
              {mounted && theme === "dark" ? (
                <Sun className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Moon className="h-4 w-4" aria-hidden="true" />
              )}
            </button>

            <Link
              href="/login/"
              className="flex h-11 items-center rounded-[var(--radius)] px-4 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            >
              Clinic Portal
            </Link>

            <Link
              href="/portal/login/"
              className="flex h-11 items-center rounded-[var(--radius)] border border-border px-4 text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
            >
              Patient Portal
            </Link>

            <Link
              href="/register/"
              className="flex h-11 items-center rounded-[var(--radius)] bg-primary px-5 text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
            >
              Start free
            </Link>
        </div>

        {/* Mobile hamburger */}
        <button
          ref={hamburgerRef}
          onClick={() => setIsOpen((v) => !v)}
          className="flex h-11 w-11 items-center justify-center rounded-[var(--radius)] text-muted-foreground hover:text-foreground hover:bg-muted transition-colors md:hidden"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          aria-label={isOpen ? "Close navigation menu" : "Open navigation menu"}
        >
          {isOpen ? (
            <X className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Menu className="h-5 w-5" aria-hidden="true" />
          )}
        </button>
      </nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="mobile-menu"
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
            tabIndex={-1}
            initial={false}
            animate={
              prefersReduced
                ? { opacity: 1 }
                : { height: "auto", opacity: 1 }
            }
            exit={
              prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }
            }
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="overflow-hidden border-t border-border/60 md:hidden"
          >
            <div className="flex flex-col gap-1 px-4 py-3 bg-background/95 backdrop-blur-md">
              {NAV_LINKS.map(({ label, href }) => {
                const active = pathname === href || pathname === `${href}/` || pathname.startsWith(`${href}/`);
                return (
                <Link
                  key={label}
                  href={href}
                  onClick={() => setIsOpen(false)}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex h-11 items-center rounded-[var(--radius)] px-3 text-sm font-medium hover:text-foreground hover:bg-muted transition-colors",
                    active ? "text-foreground bg-muted" : "text-muted-foreground",
                  )}
                >
                  {label}
                </Link>
                );
              })}

              <div className="mt-3 flex flex-col gap-2 border-t border-border pt-3">
                <button
                  onClick={(e) => {
                    toggleTheme(e);
                    setIsOpen(false);
                  }}
                  className={cn(
                    "flex h-11 items-center gap-2 rounded-[var(--radius)] px-3 text-sm font-medium transition-colors",
                    "text-muted-foreground hover:text-foreground hover:bg-muted"
                  )}
                >
                  {mounted && theme === "dark" ? (
                    <>
                      <Sun className="h-4 w-4" aria-hidden="true" />
                      Switch to light mode
                    </>
                  ) : (
                    <>
                      <Moon className="h-4 w-4" aria-hidden="true" />
                      Switch to dark mode
                    </>
                  )}
                </button>

                <Link
                  href="/login/"
                  onClick={() => setIsOpen(false)}
                  className="flex h-11 items-center justify-center rounded-[var(--radius)] border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors"
                >
                  Clinic Portal
                </Link>

                <Link
                  href="/portal/login/"
                  onClick={() => setIsOpen(false)}
                  className="flex h-11 items-center justify-center rounded-[var(--radius)] border border-border text-sm font-medium text-foreground hover:bg-muted transition-colors"
                >
                  Patient Portal
                </Link>

                <Link
                  href="/register/"
                  onClick={() => setIsOpen(false)}
                  className="flex h-11 items-center justify-center rounded-[var(--radius)] bg-primary text-sm font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
                >
                  Start free
                </Link>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
    </>
  );
}
