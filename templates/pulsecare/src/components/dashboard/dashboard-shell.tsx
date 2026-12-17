'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useEffect, useRef } from 'react';
import { AnimatePresence, motion } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import {
  Menu, X, Bell, Sun, Moon, LogOut, ChevronDown,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTheme } from '@/components/providers';
import { useFocusTrap } from '@/hooks/use-focus-trap';
import { SidebarNav, USER_MENU_ITEMS } from '@/components/dashboard/dashboard-nav';

export interface DashboardShellProps {
  children: React.ReactNode;
  title: string;
}

export function DashboardShell({ children, title }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  // Read the saved state after hydration so the first render matches the server.
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCollapsed(localStorage.getItem('sidebar-collapsed') === "true");
    } catch {
      /* storage denied: keep the sidebar open */
    }
  }, []);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const mobileSidebarRef = useRef<HTMLElement>(null);
  const notifPanelRef = useRef<HTMLDivElement>(null);
  const userMenuPanelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(mobileSidebarRef, sidebarOpen);
  useFocusTrap(notifPanelRef, notifOpen);
  useFocusTrap(userMenuPanelRef, userMenuOpen);
  const prefersReduced = !useMotionSafe();

  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe one-time mount marker
  useEffect(() => setMounted(true), []);

  // Mask Transition State
  const [maskVisible, setMaskVisible] = useState(false);
  const [maskOpacity, setMaskOpacity] = useState(0);
  const prevPathname = useRef(pathname);

  // Fade mask out after route updates + close menus
  useEffect(() => {
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
       
      setUserMenuOpen(false);
      setNotifOpen(false);
      setTimeout(() => {
        setMaskOpacity(0);
        setTimeout(() => setMaskVisible(false), 300);
      }, 50);
    }
  }, [pathname]);

  // Close user menu on outside click
  useEffect(() => {
    if (!userMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [userMenuOpen]);

  // Close notification panel on outside click
  useEffect(() => {
    if (!notifOpen) return;
    const handler = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [notifOpen]);

  // Escape key closes overlays
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (notifOpen) { setNotifOpen(false); return; }
        if (userMenuOpen) { setUserMenuOpen(false); return; }
        if (sidebarOpen) { setSidebarOpen(false); return; }
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [notifOpen, userMenuOpen, sidebarOpen]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href === pathname) return;
    
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    
    e.preventDefault();
    setSidebarOpen(false);
    
    setMaskVisible(true);
    requestAnimationFrame(() => setMaskOpacity(1));
    
    // Push route once mask covers the content
    setTimeout(() => {
      router.push(href);
    }, 200);
  };

  return (
    <div className="flex h-[100dvh] bg-background overflow-hidden">
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "hidden lg:flex flex-col shrink-0 bg-card border-r border-border transition-[width] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] overflow-hidden",
          collapsed ? "lg:w-16" : "lg:w-64"
        )}
      >
        <SidebarNav
          pathname={pathname}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => {
            const next = !prev;
            localStorage.setItem('sidebar-collapsed', String(next));
            return next;
          })}
          onLinkClick={handleNavClick}
        />
      </aside>

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              key="overlay"
              initial={false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-foreground/20 backdrop-blur-sm lg:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              key="sidebar"
              ref={mobileSidebarRef}
              initial={false}
              animate={{ x: 0 }}
              exit={{ x: prefersReduced ? 0 : -256 }}
              transition={{ type: 'spring', stiffness: 400, damping: 40 }}
              className="fixed left-0 bottom-0 top-0 z-50 w-64 bg-card border-r border-border flex flex-col lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              tabIndex={-1}
            >
              <button
                onClick={() => setSidebarOpen(false)}
                className="absolute top-3 right-3 p-2 rounded-lg text-muted-foreground hover:bg-muted min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
              <SidebarNav pathname={pathname} onLinkClick={handleNavClick} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="flex items-center gap-3 px-5 bg-card border-b border-border shrink-0 h-16">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-muted-foreground hover:bg-muted min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Open navigation menu"
            aria-expanded={sidebarOpen}
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-base font-semibold text-foreground font-display flex-1 truncate">
            {title}
          </h1>

          {/* Theme toggle */}
          <button
            onClick={(e) => toggleTheme(e)}
            className="p-2 rounded-lg text-muted-foreground hover:text-primary hover:bg-muted min-h-[44px] min-w-[44px] flex items-center justify-center transition-colors"
            aria-label={mounted && theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {mounted && theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {/* Notifications */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="relative p-2 rounded-lg text-muted-foreground hover:bg-muted min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Notifications"
              aria-expanded={notifOpen}
            >
              <Bell className="h-5 w-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-destructive rounded-full" aria-hidden="true" />
            </button>
            <AnimatePresence>
              {notifOpen && (
                <motion.div
                  ref={notifPanelRef}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Notifications"
                  tabIndex={-1}
                  initial={{ opacity: 0, y: 4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.12 }}
                  className="absolute right-0 top-full mt-2 w-80 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden"
                >
                  <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                    <p className="text-sm font-semibold text-foreground">Notifications</p>
                    <span className="text-[10px] font-semibold text-primary bg-primary/10 px-2 py-0.5 rounded-full">3 new</span>
                  </div>
                  <ul className="divide-y divide-border max-h-80 overflow-y-auto" data-lenis-prevent>
                    {[
                      { icon: '🔬', title: 'Lab results ready', desc: 'Eleanor Hartman: Comprehensive Metabolic Panel', time: '2 hours ago', unread: true },
                      { icon: '💊', title: 'Refill request', desc: 'Marcus Webb: Metformin 1500mg ER (0 refills remaining)', time: '5 hours ago', unread: true },
                      { icon: '📋', title: 'Intake form completed', desc: 'Sofia Reyes: Pre-visit questionnaire submitted', time: '1 day ago', unread: true },
                      { icon: '📅', title: 'Appointment confirmed', desc: 'Fatima Al-Hassan: June 15 at 9:00 AM', time: '2 days ago', unread: false },
                      { icon: '💬', title: 'New message', desc: 'James Thornton: Post-surgery follow-up question', time: '3 days ago', unread: false },
                    ].map((n, i) => (
                      <li key={i} className={cn('flex gap-3 px-4 py-3 hover:bg-muted/50 transition-colors cursor-pointer', n.unread && 'bg-primary/[0.03]')}>
                        <span className="text-base shrink-0 mt-0.5">{n.icon}</span>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="text-sm font-medium text-foreground truncate">{n.title}</p>
                            {n.unread && <span className="w-1.5 h-1.5 rounded-full bg-primary shrink-0" />}
                          </div>
                          <p className="text-xs text-muted-foreground truncate mt-0.5">{n.desc}</p>
                          <p className="text-[10px] text-muted-foreground mt-1">{n.time}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                  <div className="px-4 py-2.5 border-t border-border">
                    <button className="text-xs text-primary font-medium hover:underline w-full text-center">View all notifications</button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User dropdown */}
          <div ref={userMenuRef} className="relative">
            <button
              onClick={() => setUserMenuOpen((v) => !v)}
              className={cn(
                "flex items-center gap-2.5 px-2 py-1.5 rounded-lg transition-colors min-h-[44px]",
                userMenuOpen ? "bg-accent" : "hover:bg-muted",
              )}
              aria-expanded={userMenuOpen}
             
            >
              <div aria-hidden="true" className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-foreground font-semibold text-xs shrink-0">
                SC
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-foreground leading-tight">Dr. Sarah Chen</p>
                <p className="text-[11px] text-muted-foreground leading-tight">Internal Medicine</p>
              </div>
              <ChevronDown className={cn("h-3.5 w-3.5 text-muted-foreground transition-transform hidden sm:block", userMenuOpen && "rotate-180")} />
              <span className="sr-only">Account menu</span>
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  ref={userMenuPanelRef}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Account menu"
                  tabIndex={-1}
                  initial={{ opacity: 0, y: 4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.12 }}
                  className="absolute right-0 top-full mt-2 w-56 bg-card border border-border rounded-xl shadow-xl py-1.5 z-50"
                >
                  <div className="px-4 py-2.5 border-b border-border mb-1">
                    <p className="text-sm font-medium text-foreground">Dr. Sarah Chen</p>
                    <p className="text-xs text-muted-foreground">Internal Medicine · MD, FACP</p>
                  </div>
                  {USER_MENU_ITEMS.map((item) => {
                    const Icon = item.icon;
                    const norm = pathname.replace(/\/+$/, '');
                    const normHref = item.href.replace(/\/+$/, '');
                    const active = norm === normHref || norm.startsWith(normHref + '/');
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        onClick={(e) => { setUserMenuOpen(false); handleNavClick(e, item.href); }}
                        className={cn(
                          "flex items-center gap-3 px-4 py-2.5 text-sm transition-colors",
                          active ? "text-primary bg-accent" : "text-muted-foreground hover:text-foreground hover:bg-muted",
                        )}
                      >
                        <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {item.label}
                      </Link>
                    );
                  })}
                  <div className="border-t border-border mt-1 pt-1">
                    <Link
                      href="/login/"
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
        </header>

        <div className="flex-1 overflow-hidden min-h-0 flex flex-col pt-0">
          <main id="main-content" data-lenis-prevent className="relative h-full overflow-y-auto overscroll-contain touch-auto p-4 lg:p-6" style={{ scrollbarGutter: 'stable' }}>
            {children}
            
            {/* Localized Page Transition Mask */}
            {maskVisible && (
              <div 
                className="absolute inset-0 z-[100] bg-background pointer-events-none transition-opacity duration-200 ease-in-out"
                style={{ opacity: maskOpacity }}
                aria-hidden="true"
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
