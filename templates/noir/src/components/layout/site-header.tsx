"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Menu, ShoppingBag } from "lucide-react";
import { Monogram } from "@/components/brand/monogram";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { NAV_LINKS, SITE_CONFIG } from "@/lib/site";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

const CartDrawer = dynamic(
  () => import("@/components/cart/cart-drawer").then((module) => module.CartDrawer),
  { loading: () => null },
);

const serviceNote = "Spring 26";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const prefersReduced = useReducedMotion();
  const navRef = useRef<HTMLElement>(null);
  const mobilePanelRef = useRef<HTMLElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  useFocusTrap(mobilePanelRef, menuOpen);
  // Anchor inert to the dialog panel (not the whole header) so siblings of
  // the dialog INSIDE the header — logo, cart button, theme toggle — are
  // marked inert + aria-hidden alongside `aria-modal="true"`. Exempt the
  // hamburger so the trigger stays clickable for touch / mouse dismissal.
  useInertBackground(mobilePanelRef, menuOpen, [hamburgerRef]);

  /* Programmatic close (Escape) — restores focus to the trigger so
     keyboard / AT users don't fall back to document.body. */
  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    hamburgerRef.current?.focus();
  }, []);

  /* Close mobile menu on Escape */
  useEffect(() => {
    if (!menuOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeMenu();
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [menuOpen, closeMenu]);

  /* Close mobile menu on outside click. Don't force focus back to the
     hamburger — the user tapped a specific target outside the menu (a
     link, an input, a button) and stealing focus on the first interaction
     forces them to tap a second time to actually use what they tapped. */
  useEffect(() => {
    if (!menuOpen) return;
    function handler(e: PointerEvent) {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("pointerdown", handler);
    return () => document.removeEventListener("pointerdown", handler);
  }, [menuOpen]);

  return (
    <>
      <header ref={navRef} className="sticky top-0 z-30 border-b border-border/70 bg-background/88 backdrop-blur-2xl pt-[env(safe-area-inset-top)]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:border focus:border-primary focus:bg-background focus:px-4 focus:py-2"
        >
          Skip to content
        </a>
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-4 sm:px-6 lg:px-8">
          <Link href="/" prefetch={false} className="flex items-center gap-4">
            <Monogram className="text-primary" />
            <div className="space-y-1">
              <p className="font-display text-[1.3rem] leading-none">{SITE_CONFIG.name}</p>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                Spring 26 collection
              </p>
            </div>
          </Link>
          <nav className="hidden items-center gap-7 xl:flex" aria-label="Primary navigation">
            {NAV_LINKS.map((link) => {
              const active = pathname === link.href || pathname === link.href.replace(/\/$/, "");
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  prefetch={false}
                  aria-current={active ? "page" : undefined}
                  className={`group/link relative text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${active ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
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
          <div className="hidden items-center gap-3 lg:flex">
            <span className="luxury-pill hidden whitespace-nowrap 2xl:inline-flex">{serviceNote}</span>
            <ThemeToggle />
            <button
              type="button"
              aria-label="Open cart drawer"
              onClick={() => setCartOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card/55 text-foreground transition-colors hover:border-primary/45 hover:text-primary"
            >
              <ShoppingBag size={16} />
            </button>
            <Button asChild variant="secondary">
              <Link href="/login/" prefetch={false}>Account</Link>
            </Button>
            <Button asChild>
              <Link href="/collection/" prefetch={false}>Shop now</Link>
            </Button>
          </div>
          <div className="flex items-center gap-3 lg:hidden">
            <button
              type="button"
              aria-label="Open cart drawer"
              onClick={() => setCartOpen(true)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card/55"
            >
              <ShoppingBag size={16} />
            </button>
            <button
              ref={hamburgerRef}
              type="button"
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              aria-expanded={menuOpen}
              aria-controls="mobile-menu"
              onClick={() => setMenuOpen((value) => !value)}
              className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-border bg-card/55"
            >
              <Menu size={16} />
            </button>
          </div>
        </div>
        <AnimatePresence>
          {menuOpen ? (
            <motion.nav
              id="mobile-menu"
              ref={mobilePanelRef}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              tabIndex={-1}
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="overflow-hidden border-t border-border lg:hidden"
            >
              <div className="grid gap-4 px-4 py-4 sm:px-6">
                <div className="cut-panel p-4">
                  <p className="eyebrow mb-2">Store note</p>
                  <p className="text-sm leading-6 text-muted-foreground">
                    The Spring 26 collection is here: coats, dresses, tailoring and bags.
                  </p>
                </div>
                {NAV_LINKS.map((link, index) => {
                  const active = pathname === link.href || pathname === link.href.replace(/\/$/, "");
                  return (
                    <div
                      key={link.href}
                      className="animate-fade-up"
                      style={{ animationDelay: `${40 * (index + 1)}ms` }}
                    >
                      <Link
                        href={link.href}
                        prefetch={false}
                        onClick={() => setMenuOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`block border px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.3em] transition-colors ${active ? "border-primary/40 text-foreground" : "border-border text-muted-foreground hover:border-primary/40 hover:text-foreground"}`}
                      >
                        {link.label}
                      </Link>
                    </div>
                  );
                })}
                <div className="grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
                  <Button asChild size="lg">
                    <Link href="/collection/" prefetch={false} onClick={() => setMenuOpen(false)}>Shop now</Link>
                  </Button>
                  <Button asChild variant="secondary" size="lg">
                    <Link href="/login/" prefetch={false} onClick={() => setMenuOpen(false)}>Account</Link>
                  </Button>
                  <ThemeToggle />
                </div>
              </div>
            </motion.nav>
          ) : null}
        </AnimatePresence>
      </header>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
