'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { useMotionSafe } from '@/lib/motion';
import { MoreHorizontal, Sun, Moon, Menu, X, LogOut, ChevronDown } from 'lucide-react';
import { SITE_CONFIG } from "@/config/site";
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/providers';
import { PRIMARY_NAV, SECONDARY_NAV, isActive, isSecondaryActive } from '@/components/portal/portal-nav';

/* ── Primary nav (desktop top bar + mobile bottom tabs) ──────── */

/* ── Secondary nav (avatar dropdown on desktop, More menu on mobile) */



export interface PortalShellProps { children: React.ReactNode }

export function PortalShell({ children }: PortalShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const prefersReduced = !useMotionSafe();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [avatarMenuOpen, setAvatarMenuOpen] = useState(false);
  const [maskVisible, setMaskVisible] = useState(false);
  const [maskOpacity, setMaskOpacity] = useState(0);
  const [mounted, setMounted] = useState(false);
  const avatarRef = useRef<HTMLDivElement>(null);
  const menuTriggerRef = useRef<HTMLButtonElement>(null);
  const drawerCloseRef = useRef<HTMLButtonElement>(null);
  const drawerHasOpenedRef = useRef(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe one-time mount marker
  useEffect(() => setMounted(true), []);
  const prevPathname = useRef(pathname);

  // Fade mask out + close menus after route change
  useEffect(() => {
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
       
      setMobileMenuOpen(false);
      setAvatarMenuOpen(false);
      setMoreMenuOpen(false);
      setTimeout(() => {
        setMaskOpacity(0);
        setTimeout(() => setMaskVisible(false), 250);
      }, 50);
    }
  }, [pathname]);

  // Focus management for mobile drawer (WCAG SC 2.1.2 / ARIA dialog pattern)
  // drawerHasOpenedRef guards against stealing focus on initial mount
  useEffect(() => {
    if (mobileMenuOpen) {
      drawerHasOpenedRef.current = true;
      drawerCloseRef.current?.focus();
    } else if (drawerHasOpenedRef.current) {
      menuTriggerRef.current?.focus();
    }
  }, [mobileMenuOpen]);

  const handlePortalNav = useCallback((e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href === pathname) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    if (!href.startsWith('/portal')) return;

    e.preventDefault();
    setMaskVisible(true);
    requestAnimationFrame(() => setMaskOpacity(1));

    setTimeout(() => {
      router.push(href);
    }, 200);
  }, [pathname, router]);

  // Close avatar dropdown on outside click
  useEffect(() => {
    if (!avatarMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) {
        setAvatarMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [avatarMenuOpen]);

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-background">
      {/* ── Top Navigation Bar ──────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-card border-b border-border">
        <div className="max-w-6xl mx-auto flex items-center h-16 px-4 lg:px-6">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <Image
              src="/logo.png"
              alt={SITE_CONFIG.name}
              width={32}
              height={32}
              loading="eager"
              priority
              className="h-8 w-8 rounded-lg object-contain"
            />
            <span className="font-display font-semibold text-foreground hidden sm:inline">
              {SITE_CONFIG.name}
            </span>
          </Link>

          {/* Desktop nav links (center) — only 4 primary items */}
          <nav className="hidden lg:flex items-center gap-1 mx-auto" aria-label="Portal navigation">
            {PRIMARY_NAV.map((item) => {
              const Icon = item.icon;
              const active = isActive(pathname, item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={(e) => handlePortalNav(e, item.href)}
                  className={cn(
                    'relative flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors',
                    active
                      ? 'text-primary'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted',
                  )}
                  aria-current={active ? 'page' : undefined}
                >
                  {active && (
                    <motion.span
                      layoutId="portal-nav-active"
                      className="absolute inset-0 rounded-lg bg-accent"
                      transition={{ type: 'spring', stiffness: 400, damping: 35 }}
                    />
                  )}
                  <Icon className="relative z-10 h-4 w-4" aria-hidden="true" />
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right side: theme toggle + avatar dropdown */}
          <div className="flex items-center gap-1.5 ml-auto lg:ml-0">
            <button
              onClick={(e) => toggleTheme(e)}
              className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-muted min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
              aria-label={mounted && theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {mounted && theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>

            {/* Avatar dropdown (desktop) */}
            <div ref={avatarRef} className="relative hidden lg:block">
              <button
                onClick={() => setAvatarMenuOpen((v) => !v)}
                className={cn(
                  'flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-colors min-h-[44px]',
                  avatarMenuOpen || isSecondaryActive(pathname)
                    ? 'bg-accent text-primary'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
                aria-expanded={avatarMenuOpen}
               
              >
                <div aria-hidden="true" className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-foreground font-semibold text-xs">
                  EH
                </div>
                <span className="text-sm font-medium text-foreground hidden xl:inline">
                  Eleanor
                </span>
                <ChevronDown className={cn('h-3.5 w-3.5 transition-transform', avatarMenuOpen && 'rotate-180')} />
                <span className="sr-only">Account menu</span>
              </button>

              <AnimatePresence>
                {avatarMenuOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 4, scale: 0.97 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.97 }}
                    transition={{ duration: 0.12 }}
                    className="absolute right-0 top-full mt-2 w-56 bg-card border border-border rounded-xl shadow-xl py-1.5 z-50"
                  >
                    {/* User info */}
                    <div className="px-4 py-2.5 border-b border-border mb-1">
                      <p className="text-sm font-medium text-foreground">Eleanor Hartman</p>
                      <p className="text-xs text-muted-foreground">Patient ID: P-001</p>
                    </div>

                    {SECONDARY_NAV.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(pathname, item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={(e) => handlePortalNav(e, item.href)}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                            active
                              ? 'text-primary bg-accent'
                              : 'text-muted-foreground hover:text-foreground hover:bg-muted',
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          {item.label}
                        </Link>
                      );
                    })}

                    <div className="border-t border-border mt-1 pt-1">
                      <Link
                        href="/portal/login/"
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      >
                        <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Sign out
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            {/* Mobile hamburger */}
            <button
              ref={menuTriggerRef}
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-muted-foreground hover:bg-muted min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="portal-mobile-menu"
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      {/* ── Mobile sidebar overlay ─────────────────────────────── */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            <motion.div
              key="portal-overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileMenuOpen(false)}
              aria-hidden="true"
            />
            <motion.div
              key="portal-menu"
              id="portal-mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Navigation menu"
              initial={prefersReduced ? { opacity: 0 } : { x: 280 }}
              animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
              exit={prefersReduced ? { opacity: 0 } : { x: 280 }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
              className="fixed right-0 bottom-0 top-0 z-50 w-72 bg-card border-l border-border flex flex-col lg:hidden"
            >
              <div className="flex items-center justify-between px-5 py-4 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-full bg-primary/20 flex items-center justify-center text-foreground font-semibold text-sm">
                    EH
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground">Eleanor Hartman</p>
                    <p className="text-xs text-muted-foreground">Patient ID: P-001</p>
                  </div>
                </div>
                <button
                  ref={drawerCloseRef}
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg text-muted-foreground hover:bg-muted min-h-[44px] min-w-[44px] flex items-center justify-center"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="flex-1 py-4 px-3 space-y-1 overflow-y-auto" aria-label="Mobile navigation">
                {[...PRIMARY_NAV, ...SECONDARY_NAV].map((item) => {
                  const Icon = item.icon;
                  const active = isActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors min-h-[44px]',
                        active
                          ? 'bg-accent text-primary'
                          : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                      )}
                      aria-current={active ? 'page' : undefined}
                    >
                      <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      {item.label}
                    </Link>
                  );
                })}
              </nav>
              <div className="border-t border-border p-4">
                <Link
                  href="/portal/login/"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm text-muted-foreground hover:bg-muted hover:text-foreground transition-colors min-h-[44px]"
                >
                  <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                  Sign out
                </Link>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Main content area ──────────────────────────────────── */}
      <main
        id="main-content"
        data-lenis-prevent
        className="relative flex-1 overflow-y-scroll pb-20 lg:pb-6"
      >
        <div className="max-w-6xl mx-auto px-4 py-6 lg:px-6 lg:py-8">
          {children}
        </div>
        {/* Content-area transition mask */}
        {maskVisible && (
          <div
            className="absolute inset-0 z-[100] bg-background pointer-events-none transition-opacity duration-200 ease-in-out"
            style={{ opacity: maskOpacity }}
            aria-hidden="true"
          />
        )}
      </main>

      {/* ── Mobile bottom tab bar ──────────────────────────────── */}
      <nav
        className="fixed bottom-0 inset-x-0 z-40 bg-card border-t border-border lg:hidden"
        aria-label="Mobile tab navigation"
      >
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto px-2">
          {PRIMARY_NAV.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={(e) => handlePortalNav(e, item.href)}
                className={cn(
                  'flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] rounded-lg transition-colors',
                  active ? 'text-primary' : 'text-muted-foreground',
                )}
                aria-current={active ? 'page' : undefined}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span className="text-[10px] font-medium">{item.label}</span>
              </Link>
            );
          })}

          {/* More tab */}
          <div className="relative">
            <button
              onClick={() => setMoreMenuOpen((prev) => !prev)}
              className={cn(
                'flex flex-col items-center justify-center gap-0.5 min-w-[56px] min-h-[44px] rounded-lg text-muted-foreground transition-colors',
                (moreMenuOpen || isSecondaryActive(pathname)) && 'text-primary',
              )}
              aria-label="More options"
              aria-expanded={moreMenuOpen}
            >
              <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
              <span className="text-[10px] font-medium">More</span>
            </button>

            <AnimatePresence>
              {moreMenuOpen && (
                <>
                  <motion.div
                    key="more-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 z-30"
                    onClick={() => setMoreMenuOpen(false)}
                  />
                  <motion.div
                    key="more-menu"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.15 }}
                    className="absolute bottom-14 right-0 z-40 w-52 bg-card border border-border rounded-xl shadow-lg py-1.5"
                  >
                    {SECONDARY_NAV.map((item) => {
                      const Icon = item.icon;
                      const active = isActive(pathname, item.href);
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={() => setMoreMenuOpen(false)}
                          aria-current={active ? 'page' : undefined}
                          className={cn(
                            'flex items-center gap-3 px-4 py-2.5 text-sm transition-colors',
                            active
                              ? 'text-primary bg-accent'
                              : 'text-muted-foreground hover:text-foreground hover:bg-muted',
                          )}
                        >
                          <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                          {item.label}
                        </Link>
                      );
                    })}
                    <div className="border-t border-border mt-1 pt-1">
                      <Link
                        href="/portal/login/"
                        onClick={() => setMoreMenuOpen(false)}
                        className="flex items-center gap-3 px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                      >
                        <LogOut className="h-4 w-4 shrink-0" aria-hidden="true" />
                        Sign out
                      </Link>
                    </div>
                  </motion.div>
                </>
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>
    </div>
  );
}
