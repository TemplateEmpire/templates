"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard, ArrowUpDown, CreditCard, CheckCircle, FileText,
  BarChart3, Settings, Zap, Bell, Search, Sun, Moon, Menu, X,
  LogOut, ChevronRight, User, PanelLeftClose, PanelLeftOpen,
} from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { useTheme } from "@/components/providers";
import { cn } from "@/lib/utils";
import { CommandPalette } from "./command-palette";
import { DashboardTransition } from "@/lib/animations/dashboard-transition";
import { useFocusTrap } from "@/hooks/use-focus-trap";

const CURRENT_USER = {
  initials: "AR",
  shortName: "Alex R.",
  fullName: "Alex Rivera",
  email: "alex@example.com",
} as const;

const NAV = [
  { href: "/dashboard/", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/ledger/", label: "Ledger", icon: ArrowUpDown },
  { href: "/dashboard/cards/", label: "Cards", icon: CreditCard },
  { href: "/dashboard/expenses/", label: "Expenses", icon: CheckCircle },
  { href: "/dashboard/invoices/", label: "Invoices", icon: FileText },
  { href: "/dashboard/analytics/", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/settings/", label: "Settings", icon: Settings },
];

const NOTIFS = [
  { id: 1, text: "Card ending 4829 was used for $1,240", time: "2m ago", unread: true },
  { id: 2, text: "Expense report EXP-412 approved by Sarah", time: "18m ago", unread: true },
  { id: 3, text: "New team member Jordan added to Engineering", time: "1h ago", unread: false },
  { id: 4, text: "Monthly spend report is ready to download", time: "3h ago", unread: false },
];

function useOutsideClick(ref: React.RefObject<HTMLElement | null>, handler: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const fn = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) handler(); };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [ref, handler, active]);
}

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);

  // Read the saved state after hydration so the first render matches the server.
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCollapsed(localStorage.getItem("sidebar-collapsed") === "true");
    } catch {
      /* storage denied: keep the sidebar open */
    }
  }, []);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const notifRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const notifPanelRef = useRef<HTMLDivElement>(null);
  const userPanelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(sidebarRef, sidebarOpen);
  useFocusTrap(notifPanelRef, notifOpen);
  useFocusTrap(userPanelRef, userOpen);

  const closeNotif = useCallback(() => setNotifOpen(false), []);
  const closeUser = useCallback(() => setUserOpen(false), []);
  useOutsideClick(notifRef, closeNotif, notifOpen);
  useOutsideClick(userRef, closeUser, userOpen);

  // Mask Transition State
  const [maskVisible, setMaskVisible] = useState(false);
  const [maskOpacity, setMaskOpacity] = useState(0);
  const prevPathname = useRef(pathname);

  // Fade mask out after route updates
  useEffect(() => {
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      setTimeout(() => {
        setMaskOpacity(0);
        setTimeout(() => setMaskVisible(false), 300);
      }, 50);
    }
  }, [pathname]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href === pathname) return;
    
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    
    e.preventDefault();
    setSidebarOpen(false);
    
    setMaskVisible(true);
    requestAnimationFrame(() => setMaskOpacity(1));
    
    // Push route once mask covers the content
    setTimeout(() => {
      router.push(href);
    }, 200);
  };

  /* Cmd+K listener + Escape to close overlays */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setCmdOpen(v => !v); }
      if (e.key === "Escape") {
        if (notifOpen) { setNotifOpen(false); return; }
        if (userOpen) { setUserOpen(false); return; }
        if (sidebarOpen) { setSidebarOpen(false); return; }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [notifOpen, userOpen, sidebarOpen]);

  const unread = NOTIFS.filter(n => n.unread).length;

  return (
    <div className="flex h-dvh overflow-hidden bg-background">
      {/* Sidebar */}
      <aside
        ref={sidebarRef}
        role="dialog"
        aria-modal="true"
        aria-label="Sidebar navigation"
        tabIndex={-1}
        className={cn(
        "flex shrink-0 flex-col border-r border-border bg-card transition-[width,transform] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] lg:translate-x-0 overflow-hidden",
        sidebarOpen ? "translate-x-0" : "-translate-x-full",
        "fixed inset-y-0 left-0 z-40 lg:static lg:z-auto",
        collapsed ? "lg:w-16 w-60" : "w-60",
      )}>
        <div className={cn(
          "flex h-14 items-center border-b border-border transition-all duration-300",
          collapsed ? "justify-center px-2" : "gap-2 px-5",
        )}>
          <Link href="/" className={cn(
            "flex items-center font-bold text-foreground",
            !collapsed && "gap-2",
          )}>
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-primary">
              <Zap className="h-3.5 w-3.5 text-primary-foreground" />
            </div>
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{}}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.15 }}
                  className="whitespace-nowrap"
                >
                  {SITE_CONFIG.name}
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        </div>

        <nav className={cn("flex-1 overflow-y-auto py-4", collapsed ? "px-2" : "px-3")}>
          <ul className="space-y-0.5">
            {NAV.map(item => {
              const isRoot = item.href === "/dashboard";
              const active = isRoot ? (pathname === "/dashboard" || pathname === "/dashboard/") : pathname.startsWith(item.href);
              return (
                <li key={item.href}>
                  <Link href={item.href} onClick={(e) => handleNavClick(e, item.href)}
                    title={collapsed ? item.label : undefined}
                    aria-current={active ? "page" : undefined}
                    onMouseEnter={() => setHoveredHref(item.href)}
                    onMouseLeave={() => setHoveredHref(null)}
                    className={cn(
                      "relative flex items-center rounded-xl py-2 text-sm font-medium transition-colors",
                      collapsed ? "justify-center px-2" : "gap-2.5 px-3",
                      active ? "text-primary" : "text-muted-foreground hover:text-foreground"
                    )}>
                    {hoveredHref === item.href && !active && (
                      <motion.span layoutId="sidebar-hover"
                        className="absolute inset-0 rounded-xl bg-secondary"
                        transition={{ type: "spring", stiffness: 500, damping: 30 }} />
                    )}
                    {active && (
                      <motion.span layoutId="sidebar-active"
                        className="absolute inset-0 rounded-xl bg-primary/10"
                        transition={{ type: "spring", stiffness: 380, damping: 30 }} />
                    )}
                    <item.icon className="relative z-10 h-4 w-4 shrink-0" />
                    <AnimatePresence>
                      {!collapsed && (
                        <motion.span
                          initial={{}}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -8 }}
                          transition={{ duration: 0.15 }}
                          className="relative z-10 whitespace-nowrap"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                    {active && !collapsed && <ChevronRight className="relative z-10 ml-auto h-3 w-3 opacity-50" />}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Collapse toggle */}
        <div className="border-t border-border p-2">
          <button
            onClick={() => setCollapsed(v => {
              const next = !v;
              try { localStorage.setItem("sidebar-collapsed", String(next)); } catch { /* noop */ }
              return next;
            })}
            className={cn(
              "hidden lg:flex w-full items-center rounded-xl p-2 text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors min-h-11",
              collapsed ? "justify-center" : "gap-2.5 px-3",
            )}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4 shrink-0" /> : <PanelLeftClose className="h-4 w-4 shrink-0" />}
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{}}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.15 }}
                  className="text-sm font-medium whitespace-nowrap"
                >
                  Collapse
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm lg:hidden"
          role="dialog" aria-modal="true" aria-label="Navigation menu"
          onClick={() => setSidebarOpen(false)} />
      )}

      {/* Main */}
      <div className="flex min-h-0 flex-1 flex-col">
        {/* Header */}
        <header className="flex h-14 items-center gap-3 border-b border-border bg-card px-4 lg:px-6">
          <button className="min-h-11 min-w-11 flex items-center justify-center rounded-lg text-muted-foreground hover:bg-secondary lg:hidden" onClick={() => setSidebarOpen(v => !v)}
            aria-label="Toggle sidebar" aria-expanded={sidebarOpen}>
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          {/* Cmd+K search trigger */}
          <button onClick={() => setCmdOpen(true)}
            aria-label="Open command palette"
            className="flex flex-1 items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:bg-muted/60">
            <Search className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span className="hidden sm:block">Search...</span>
            <kbd className="ml-auto hidden rounded border border-border bg-card px-1.5 py-0.5 text-[10px] font-medium sm:block">⌘K</kbd>
          </button>

          <div className="flex items-center gap-1">
            {/* Theme toggle */}
            <button onClick={(e) => toggleTheme(e)} aria-label="Toggle theme"
              className="min-h-11 min-w-11 flex items-center justify-center rounded-lg p-2 border border-white/[0.08] bg-white/[0.04] backdrop-blur-md text-muted-foreground transition-all hover:border-white/20 hover:bg-white/[0.08] hover:text-foreground hover:shadow-[0_0_12px_color-mix(in_oklch,var(--primary)_15%,transparent)]">
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            {/* Notifications */}
            <div ref={notifRef} className="relative z-50">
              <button onClick={() => { setNotifOpen(v => !v); setUserOpen(false); }}
                aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
                aria-expanded={notifOpen}
                className="relative min-h-11 min-w-11 flex items-center justify-center rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-foreground">
                <Bell className="h-4 w-4" />
                {unread > 0 && (
                  <span aria-hidden="true" className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-[var(--debit)] text-[9px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </button>
              {notifOpen && (
                <div ref={notifPanelRef} role="dialog" aria-modal="true" aria-label="Notifications" tabIndex={-1} className="absolute right-0 top-full mt-2 w-80 rounded-xl border border-border bg-card shadow-xl">
                  <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                    <span className="text-xs font-semibold text-foreground">Notifications</span>
                    <button className="min-h-10 min-w-10 flex items-center justify-center text-[10px] text-primary underline">Mark all read</button>
                  </div>
                  <div className="max-h-64 overflow-y-auto">
                    {NOTIFS.map(n => (
                      <div key={n.id} className={cn("flex gap-3 px-4 py-3 text-xs transition-colors hover:bg-muted/50",
                        n.unread && "bg-primary/5")}>
                        <span className={cn("mt-1 h-1.5 w-1.5 shrink-0 rounded-full", n.unread ? "bg-primary" : "bg-transparent")} />
                        <div>
                          <p className="text-foreground">{n.text}</p>
                          <p className="mt-0.5 text-muted-foreground">{n.time}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-border px-4 py-2">
                    <Link href="/dashboard/settings/" className="block px-2 py-1.5 text-[10px] text-primary underline"
                      onClick={() => setNotifOpen(false)}>View all notifications</Link>
                  </div>
                </div>
              )}
            </div>

            {/* User avatar */}
            <div ref={userRef} className="relative z-50">
              <button onClick={() => { setUserOpen(v => !v); setNotifOpen(false); }}
                aria-expanded={userOpen} aria-label="User menu"
                className="flex items-center gap-2 rounded-lg p-1.5 min-h-11 hover:bg-secondary">
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-xs font-bold text-[var(--primary-solid-foreground)]">
                  {CURRENT_USER.initials}
                </div>
                <span className="hidden text-sm font-medium text-foreground lg:block">{CURRENT_USER.shortName}</span>
              </button>
              {userOpen && (
                <div ref={userPanelRef} role="dialog" aria-modal="true" aria-label="User menu" tabIndex={-1} className="absolute right-0 top-full mt-2 w-56 rounded-xl border border-border bg-card shadow-xl">
                  <div className="border-b border-border px-4 py-3">
                    <p className="text-sm font-medium text-foreground">{CURRENT_USER.fullName}</p>
                    <p className="text-xs text-muted-foreground">{CURRENT_USER.email}</p>
                  </div>
                  <div className="p-1.5">
                    <Link href="/dashboard/settings/" onClick={() => setUserOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary hover:text-foreground">
                      <User className="h-4 w-4" /> Settings
                    </Link>
                    <Link href="/" onClick={() => setUserOpen(false)}
                      className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--debit)] hover:bg-[var(--debit)]/10">
                      <LogOut className="h-4 w-4" /> Sign out
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-hidden min-h-0 flex flex-col pt-0">
          <main id="main-content" data-lenis-prevent className="relative h-full overflow-y-auto overscroll-contain touch-auto p-4 lg:p-6">
            <DashboardTransition>{children}</DashboardTransition>
            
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

      <CommandPalette open={cmdOpen} onClose={() => setCmdOpen(false)} />
    </div>
  );
}
