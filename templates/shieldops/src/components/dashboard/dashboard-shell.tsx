"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Shield, LayoutDashboard, AlertTriangle, ScrollText,
  CheckSquare, Kanban, Users, Settings, Bug,
  PanelLeftClose, PanelLeftOpen, Search, Sun, Moon,
  Menu, ChevronRight, Activity, FileText, Monitor,
} from "lucide-react";
import { CommandPalette } from "@/components/dashboard/command-palette";
import { NotificationDropdown } from "@/components/dashboard/notification-dropdown";
import { AvatarDropdown } from "@/components/dashboard/avatar-dropdown";
import { DashboardTransition } from "@/lib/animations/dashboard-transition";
import { useState, useEffect, useCallback, useRef } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/providers";
import { SITE_CONFIG } from "@/config/site";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { useInertBackground } from "@/hooks/use-inert-background";

const SIDEBAR_KEY = "te-sidebar-collapsed";

const NAV_ITEMS = [
  { href: "/dashboard/",             icon: LayoutDashboard, label: "Overview" },
  { href: "/dashboard/threat-feed/", icon: AlertTriangle,   label: "Threat Feed",  badge: "12" },
  { href: "/dashboard/siem/",        icon: Activity,        label: "SIEM" },
  { href: "/dashboard/playbooks/",   icon: FileText,        label: "Playbooks" },
  { href: "/dashboard/endpoints/",   icon: Monitor,         label: "Endpoints" },
  { href: "/dashboard/audit-logs/",  icon: ScrollText,      label: "Audit Logs" },
  { href: "/dashboard/compliance/",  icon: CheckSquare,     label: "Compliance" },
  { href: "/dashboard/triage/",           icon: Kanban,          label: "Alert Triage", badge: "5" },
  { href: "/dashboard/vulnerabilities/", icon: Bug,             label: "Vulnerabilities", badge: "4" },
  { href: "/dashboard/access/",          icon: Users,           label: "Access Mgmt" },
  { href: "/dashboard/settings/",    icon: Settings,        label: "Settings" },
] as const;

interface DashboardShellProps { children: React.ReactNode }

export function DashboardShell({ children }: DashboardShellProps) {
  // SSR-safe pattern: start expanded, then sync from localStorage after mount.
  // Reading localStorage during the useState initialiser causes a hydration
  // mismatch because the server-rendered HTML always sees `false` (no window)
  // while the client first render may see `true` from a previously persisted
  // preference — that flips w-56→w-14, the icon, the title, and the conditional
  // text rendering in this component.
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const pathname                    = usePathname();
  const { resolvedTheme, toggleTheme } = useTheme();
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  // Motion's reducedMotion config skips opacity/transform tweens but NOT layout
  // (layoutId) animations, so we gate them manually for the sidebar indicators.
  const prefersReduced = useReducedMotion();
  const sidebarRef = useRef<HTMLElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  useFocusTrap(sidebarRef, mobileOpen);
  // Mark every sibling at every level from `shellRef` up to <body> as inert
  // + aria-hidden while the mobile drawer is open (WCAG 2.2 SC 4.1.2), mirroring
  // the site-header pattern. `shellRef` wraps the drawer, its click-to-close
  // backdrop AND the hamburger trigger (all inside the shell), so every dismiss
  // control stays interactive while everything outside the shell goes inert.
  useInertBackground(shellRef, mobileOpen);

  // Sync collapsed state from localStorage AFTER mount so SSR/client first render agree.
  useEffect(() => {
    if (localStorage.getItem(SIDEBAR_KEY) === "true") {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe hydration sync, mirrors ThemeProvider pattern in providers.tsx
      setCollapsed(true);
    }
  }, []);

  const toggleCollapsed = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_KEY, String(next));
      return next;
    });
  }, []);

  const crumb = NAV_ITEMS.slice(1).find((item) => pathname.startsWith(item.href))?.label ?? "Overview";
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setSearchOpen((v) => !v); }
      if (e.key === "Escape") setSearchOpen(false);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  /* Close mobile nav on Escape */
  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <div ref={shellRef} className="flex min-h-[100dvh] bg-background">
      <CommandPalette key={searchOpen ? "open" : "closed"} open={searchOpen} onClose={() => setSearchOpen(false)} />
      {/* Mobile overlay — decorative backdrop, clicks dismiss the drawer */}
      {mobileOpen && (
        <div
          aria-hidden="true"
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar — a landmark on desktop (always visible), a modal dialog on
          mobile only while open (slide-in drawer with focus trap + backdrop). */}
      <aside
        ref={sidebarRef}
        aria-label="Sidebar navigation"
        {...(mobileOpen ? { role: "dialog", "aria-modal": true } : {})}
        tabIndex={-1}
        className={cn(
        "fixed bottom-0 top-0 left-0 z-40 flex flex-col border-r border-border bg-card transition-all duration-200",
        "-translate-x-full md:translate-x-0",
        mobileOpen && "translate-x-0",
        collapsed ? "w-14" : "w-56",
      )}>
        {/* Logo — links home */}
        <Link href="/" className={cn(
          "flex h-14 items-center border-b border-border px-3 hover:bg-muted/50 transition-colors",
          !collapsed && "gap-2.5",
        )}>
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-primary/30 bg-primary/10">
            <Shield className="h-4 w-4 text-primary" />
          </div>
          {!collapsed && (
            <span className="text-sm font-semibold truncate text-foreground">
              Shield<span className="text-primary">Ops</span>
            </span>
          )}
        </Link>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname === `${item.href}/` || (item.href !== "/dashboard/" && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} title={collapsed ? item.label : undefined} onClick={() => setMobileOpen(false)}
                aria-current={active ? "page" : undefined}
                onMouseEnter={() => setHoveredHref(item.href)}
                onMouseLeave={() => setHoveredHref(null)}
                className={cn(
                  "relative flex items-center rounded-lg py-2 text-sm transition-colors duration-150 group",
                  collapsed ? "justify-center px-2" : "gap-3 px-3",
                  active
                    ? "text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                {hoveredHref === item.href && !active && (
                  <motion.span
                    {...(prefersReduced ? {} : { layoutId: "sidebar-hover" })}
                    className="absolute inset-0 rounded-lg bg-muted"
                    transition={prefersReduced ? { duration: 0 } : { type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
                {active && (
                  <motion.span
                    {...(prefersReduced ? {} : { layoutId: "sidebar-active" })}
                    className="absolute inset-0 rounded-lg bg-primary/10"
                    transition={prefersReduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                {active && !collapsed && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 z-10 h-5 w-[3px] rounded-r-full bg-primary" />
                )}
                <item.icon className="relative z-10 h-4 w-4 shrink-0" />
                {!collapsed && (
                  <>
                    <span className="relative z-10 flex-1 truncate">{item.label}</span>
                    {"badge" in item && item.badge && (
                      <span className="relative z-10 badge-critical text-[10px] rounded-full px-1.5 py-0.5 font-mono font-semibold">
                        {item.badge}
                      </span>
                    )}
                  </>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Collapse toggle — desktop only; mobile uses the drawer close button */}
        <div className="hidden md:block border-t border-border p-2">
          <button onClick={toggleCollapsed}
            className="flex w-full items-center justify-center rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className={cn("flex min-w-0 flex-1 flex-col transition-[margin] duration-200", "ml-0", collapsed ? "md:ml-14" : "md:ml-56")}>
        {/* Header — offset below the demo banner (var resolves to 0 in developer
            builds) so the sticky header doesn't tuck under the fixed banner. */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-4 border-b border-border bg-background/90 backdrop-blur px-4">
          <button
            className="flex h-8 w-8 min-h-[44px] min-w-[44px] md:hidden items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            <Menu className="h-4 w-4" />
          </button>
          {crumb !== "Overview" && (
            <nav className="hidden items-center gap-1.5 text-sm md:flex" aria-label="Breadcrumb">
              <span className="text-muted-foreground">{SITE_CONFIG.name}</span>
              <ChevronRight className="h-3 w-3 text-muted-foreground" />
              <span className="font-medium text-foreground">{crumb}</span>
            </nav>
          )}
          <button type="button" onClick={() => setSearchOpen(true)} className="ml-auto flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground">
            <Search aria-hidden="true" className="h-3.5 w-3.5" /><span className="hidden sm:inline">Search…</span><span className="sr-only sm:hidden">Search</span>
            <kbd aria-hidden="true" className="hidden rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] sm:inline">⌘K</kbd>
          </button>
          <div className="flex items-center gap-1.5">
            <button
              onClick={(e) => toggleTheme(e)}
              className="flex h-8 w-8 min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-foreground/[0.08] bg-foreground/[0.04] backdrop-blur-md text-muted-foreground transition-all hover:border-foreground/20 hover:bg-foreground/[0.08] hover:text-foreground hover:shadow-[0_0_12px_var(--brand-glow-strong)]"
              aria-label="Toggle theme"
            >
              {resolvedTheme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <NotificationDropdown />
            <AvatarDropdown />
          </div>
        </header>

        <main id="main-content" className="relative flex-1 overflow-y-auto overflow-x-clip min-w-0">
          <DashboardTransition>{children}</DashboardTransition>
        </main>
      </div>
    </div>
  );
}
