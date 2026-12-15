"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Shield, Menu, X, ChevronDown, Sun, Moon } from "lucide-react";
import { useState, useRef, useEffect, useCallback } from "react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/providers";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

const PRODUCT_LINKS = [
  { href: "/product/threat-intel/",  label: "Threat Intelligence", desc: "Real-time feed of global threats" },
  { href: "/product/siem/",          label: "SIEM",                desc: "Security information & event management" },
  { href: "/product/soar/",          label: "SOAR",                desc: "Automated response playbooks" },
  { href: "/product/edr/",           label: "EDR",                 desc: "Endpoint detection & response" },
  { href: "/product/compliance/",    label: "Compliance",          desc: "SOC2, ISO27001, HIPAA automation" },
];

const NAV_LINKS = [
  { href: "/pricing/",  label: "Pricing" },
  { href: "/docs/",     label: "Docs" },
  { href: "/blog/",     label: "Blog" },
  { href: "/about/",    label: "Company" },
] as const;

export function SiteHeader() {
  const [menuOpen, setMenuOpen]       = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const { resolvedTheme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const closeTimer                     = useRef<ReturnType<typeof setTimeout> | null>(null);
  const headerRef                      = useRef<HTMLElement>(null);
  const mobileMenuRef                  = useRef<HTMLDivElement>(null);
  const hamburgerRef                   = useRef<HTMLButtonElement>(null);
  useFocusTrap(mobileMenuRef, menuOpen);
  // Mark every sibling at every level from `headerRef` up to <body> as inert
  // + aria-hidden while the mobile menu is open (WCAG 2.2 SC 4.1.2). Use
  // `headerRef` so the hamburger trigger AND the click-to-close backdrop
  // (both inside the header) stay interactive.
  useInertBackground(headerRef, menuOpen);

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    // Restore focus to the trigger so keyboard / AT users don't end up
    // on a removed menu element falling back to document.body.
    hamburgerRef.current?.focus();
  }, []);

  // Close mobile menu on route change — setState in effect is deliberate here:
  // navigating is an external state change (URL), and we sync our UI (menu
  // closed) to it. Alternative approaches (event handlers on every Link) are
  // fragile across Link/button navigations.
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setMenuOpen(false); }, [pathname]);

  // Close mobile menu on Escape key — return focus to the hamburger trigger
  useEffect(() => {
    if (!menuOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMenu();
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [menuOpen, closeMenu]);

  // Clear pending dropdown close timeout on unmount to avoid a setState
  // call after the component has been removed (silent in React 19, but a leak).
  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  const openProduct  = () => { if (closeTimer.current) clearTimeout(closeTimer.current); setProductOpen(true); };
  const closeProduct = () => { closeTimer.current = setTimeout(() => setProductOpen(false), 120); };

  return (
    <header ref={headerRef} className={cn(
        "sticky top-0 z-50 w-full border-b border-border pt-[env(safe-area-inset-top)]",
        "bg-background/90 backdrop-blur-lg backdrop-saturate-150",
      )}>
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link href="/" scroll className="flex items-center gap-2.5 group" onClick={() => window.scrollTo({ top: 0 })}>
          <div className="flex h-7 w-7 items-center justify-center rounded-md border border-primary/30 bg-primary/10 transition-colors group-hover:bg-primary/15">
            <Shield className="h-4 w-4 text-primary" />
          </div>
          <span className="text-base font-semibold tracking-tight text-foreground">
            Shield<span className="text-primary">Ops</span>
          </span>
        </Link>

        {/* Desktop nav */}
        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {/* Product dropdown — wrapper handles focus-within so keyboard
              tabbing into the menu items keeps it open; Escape closes. */}
          <div
            className="relative"
            onMouseEnter={openProduct}
            onMouseLeave={closeProduct}
            onFocus={openProduct}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) closeProduct();
            }}
            onKeyDown={(e) => { if (e.key === "Escape") setProductOpen(false); }}
          >
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={productOpen}
              onClick={() => setProductOpen((v) => !v)}
              className="flex items-center gap-1 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--ring)]"
            >
              Product <ChevronDown className={cn("h-3.5 w-3.5 transition-transform", productOpen && "rotate-180")} aria-hidden="true" />
            </button>
            {productOpen && (
              <div
                role="menu"
                aria-label="Product"
                className="absolute left-0 top-full mt-0 pt-1 w-72"
              >
                <div className="rounded-xl border border-border bg-popover p-2 shadow-2xl shadow-black/30">
                {PRODUCT_LINKS.map((l) => (
                  <Link key={l.href} href={l.href}
                    role="menuitem"
                    className="block rounded-lg px-3 py-2.5 transition-colors hover:bg-muted group focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
                  >
                    <div className="text-sm font-medium text-popover-foreground transition-colors group-hover:text-primary">{l.label}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{l.desc}</div>
                  </Link>
                ))}
                </div>
              </div>
            )}
          </div>

          {NAV_LINKS.map((link) => {
            const active = pathname === link.href || pathname === `${link.href}/` || pathname.startsWith(`${link.href}/`);
            return (
            <Link key={link.href} href={link.href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "rounded-md px-3 py-2 text-sm transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--ring)]",
                active ? "text-foreground font-medium" : "text-muted-foreground",
              )}
            >
              {link.label}
            </Link>
            );
          })}
        </nav>

        {/* CTAs + theme toggle */}
        <div className="hidden items-center gap-2 md:flex">
          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-foreground/[0.08] bg-foreground/[0.04] backdrop-blur-md text-muted-foreground transition-[background-color,border-color,color,box-shadow] duration-150 hover:border-foreground/20 hover:bg-foreground/[0.08] hover:text-foreground hover:shadow-[0_0_12px_var(--brand-glow-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--ring)]"
            aria-label="Toggle theme"
          >
            {resolvedTheme === "dark"
              ? <Sun className="h-4 w-4" />
              : <Moon className="h-4 w-4" />
            }
          </button>
          <Link href="/login/"
            className="rounded-md px-4 py-2 text-sm text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--ring)]"
          >
            Sign In
          </Link>
          <Link href="/register/"
            className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-sm font-medium text-[var(--brand-accent-foreground)] transition-colors hover:bg-[var(--brand-accent-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--ring)]"
          >
            Get Demo
          </Link>
        </div>

        {/* Mobile toggle */}
        <button
          ref={hamburgerRef}
          onClick={() => setMenuOpen((v) => !v)}
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          className="flex h-11 w-11 items-center justify-center rounded-md text-muted-foreground hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-background focus-visible:ring-[var(--ring)] md:hidden"
        >
          {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <>
        <div className="fixed inset-0 z-40 bg-[var(--background)]/60 md:hidden" onClick={closeMenu} aria-hidden="true" />
        <div
          id="mobile-menu"
          ref={mobileMenuRef}
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          tabIndex={-1}
          className="relative z-50 border-t border-border bg-background px-4 pb-4 md:hidden"
        >
          <nav className="flex flex-col gap-1 pt-3">
            {PRODUCT_LINKS.map((l) => {
              const active = pathname === l.href || pathname === `${l.href}/` || pathname.startsWith(`${l.href}/`);
              return (
              <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-2 text-sm hover:text-foreground hover:bg-muted transition-colors",
                  active ? "text-foreground font-medium" : "text-muted-foreground",
                )}
              >
                {l.label}
              </Link>
              );
            })}
            <div className="my-1 border-t border-border" />
            {NAV_LINKS.map((l) => {
              const active = pathname === l.href || pathname === `${l.href}/` || pathname.startsWith(`${l.href}/`);
              return (
              <Link key={l.href} href={l.href} onClick={() => setMenuOpen(false)}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-md px-3 py-2 text-sm hover:text-foreground hover:bg-muted transition-colors",
                  active ? "text-foreground font-medium" : "text-muted-foreground",
                )}
              >
                {l.label}
              </Link>
              );
            })}
            <div className="mt-3 flex flex-col gap-2">
              <button
                onClick={toggleTheme}
                className="rounded-md px-4 py-2 text-sm text-center border border-border text-foreground flex items-center justify-center gap-2"
              >
                {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                {resolvedTheme === "dark" ? "Light Mode" : "Dark Mode"}
              </button>
              <Link href="/login/" className="rounded-md px-4 py-2 text-sm text-center border border-border text-foreground">Sign In</Link>
              <Link href="/register/" className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-sm font-medium text-[var(--brand-accent-foreground)] text-center">Get Demo</Link>
            </div>
          </nav>
        </div>
        </>
      )}
    </header>
  );
}
