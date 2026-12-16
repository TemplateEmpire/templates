"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard, Globe2, Calculator, Zap, FileText, Settings,
  Leaf, Sun, Moon, Download, ChevronDown, ChevronRight, Menu,
  PanelLeftClose, PanelLeftOpen, Search, Upload, BookOpen, TreePine,
} from "lucide-react";
import { CommandPalette } from "@/components/dashboard/command-palette";
import { DashboardTransition } from "@/lib/animations/dashboard-transition";
import { NotificationDropdown } from "@/components/dashboard/notification-dropdown";
import { UserMenuDropdown } from "@/components/dashboard/user-menu-dropdown";
import { useTheme } from "@/components/providers";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/config/site";

const NAV_ITEMS = [
  { label: "Overview",     href: "/dashboard/",              icon: LayoutDashboard, desktopOnly: false },
  { label: "Supply Chain", href: "/dashboard/supply-chain/", icon: Globe2,          desktopOnly: false },
  { label: "Calculator",   href: "/dashboard/calculator/",   icon: Calculator,      desktopOnly: false },
  { label: "Energy Flow",  href: "/dashboard/energy-flow/",     icon: Zap,             desktopOnly: true  },
  { label: "Data Pipeline",href: "/dashboard/data-pipeline/",  icon: Upload,          desktopOnly: false },
  { label: "Factors",      href: "/dashboard/emission-factors/",icon: BookOpen,        desktopOnly: true  },
  { label: "Offsets",      href: "/dashboard/offsets/",         icon: TreePine,        desktopOnly: false },
  { label: "Reports",      href: "/dashboard/reports/",         icon: FileText,        desktopOnly: false },
  { label: "Settings",     href: "/dashboard/settings/",     icon: Settings,        desktopOnly: false },
];

const PAGE_META: Record<string, { title: string; description: string }> = {
  "/dashboard":              { title: "Emissions Overview",  description: "FY 2024 \u00b7 Full Year (Jan\u2013Dec)" },
  "/dashboard/supply-chain": { title: "Supply Chain Map",    description: "Scope 3 upstream emissions by supplier location" },
  "/dashboard/calculator":   { title: "Scope Calculator",    description: "Estimate your organisation\u2019s GHG footprint" },
  "/dashboard/energy-flow":  { title: "Energy Flow",         description: "Sankey-style breakdown of energy sources to emission scopes" },
  "/dashboard/data-pipeline":   { title: "Data Pipeline",       description: "Upload, validate, and lock emission data" },
  "/dashboard/emission-factors":{ title: "Emission Factors",    description: "Searchable factor library \u00b7 DEFRA, EPA, IPCC" },
  "/dashboard/offsets":         { title: "Carbon Offsets",      description: "Offset portfolio and retirement tracking" },
  "/dashboard/reports":         { title: "Reports",             description: "Sustainability disclosures and board updates" },
  "/dashboard/settings":        { title: "Settings",            description: "Organisation, reporting, and integration preferences" },
  "/dashboard/empty":        { title: "No data yet",         description: "Start tracking your emissions" },
};

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  // Start with a deterministic value so SSR output and first client render
  // match. Sync from localStorage in an effect after mount (R-013 hydration
  // mismatch fix). Calling setState in an effect IS the correct pattern for
  // external-store sync — the alternative useSyncExternalStore adds machinery
  // we don't need for a one-off localStorage read.
  const [collapsed, setCollapsed]   = useState(false);
  useEffect(() => {
    // localStorage can throw in privacy mode, sandboxed iframes, or on quota
    // exhaustion — fall back silently to the default collapsed=false.
    try {
      const stored = localStorage.getItem('sidebar-collapsed');
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (stored === 'true') setCollapsed(true);
    } catch { /* storage unavailable; use default */ }
  }, []);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(true);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 768px)");
    const update = () => setIsDesktop(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const pathname                    = usePathname();
  const { theme, toggleTheme }      = useTheme();
  const mobileSidebarRef            = useRef<HTMLElement>(null);
  useFocusTrap(mobileSidebarRef, mobileOpen);

  // Persist sidebar collapsed state across route changes
  useEffect(() => {
    try {
      localStorage.setItem('sidebar-collapsed', String(collapsed));
    } catch { /* storage unavailable; state persists in-memory only */ }
  }, [collapsed]);

  const meta = PAGE_META[pathname] ?? PAGE_META["/dashboard"]!;
  const title = meta.title;
  const description = meta.description;
  const crumb = NAV_ITEMS.slice(1).find((item) => pathname.startsWith(item.href))?.label ?? "Overview";

  // ⌘K / Ctrl+K keyboard shortcut + Escape closes mobile nav
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") { e.preventDefault(); setSearchOpen((v) => !v); }
      if (e.key === "Escape") {
        setSearchOpen(false);
        setMobileOpen(false);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <div className="flex min-h-[100dvh] bg-background">
      <CommandPalette key={searchOpen ? "open" : "closed"} open={searchOpen} onClose={() => setSearchOpen(false)} />

      {/* Mobile overlay — click target only; focus/dialog semantics live on <aside> */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-30 bg-background/80 backdrop-blur-sm md:hidden"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Sidebar — inert when off-screen on mobile so focus can't escape into hidden nav.
          inert already hides the subtree from AT, so no explicit aria-hidden is needed. */}
      <aside
        ref={mobileSidebarRef}
        aria-label="Dashboard navigation"
        role={!isDesktop && mobileOpen ? "dialog" : undefined}
        aria-modal={!isDesktop && mobileOpen ? true : undefined}
        inert={!mobileOpen && !isDesktop ? true : undefined}
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex flex-col border-r border-border bg-card transition-[width,transform] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] overflow-hidden",
          "-translate-x-full md:translate-x-0",
          mobileOpen && "translate-x-0",
          collapsed ? "md:w-16 w-56" : "w-56",
        )}
      >
        {/* Logo */}
        <Link href="/" prefetch={false} className={cn(
          "flex h-14 items-center border-b border-border px-3 hover:bg-muted/50 transition-colors",
          !collapsed && "gap-2.5",
        )}>
          <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[color:var(--scope-1)]/10 border border-[color:var(--scope-1)]/30">
            <Leaf className="h-4 w-4 text-[color:var(--scope-1)]" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.span
                initial={{ x: -8 }}
                animate={{ x: 0 }}
                exit={{ x: -8 }}
                transition={{ duration: 0.15 }}
                className="text-sm font-semibold truncate text-foreground whitespace-nowrap"
              >
                {SITE_CONFIG.name}
              </motion.span>
            )}
          </AnimatePresence>
        </Link>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto py-3 px-2 space-y-0.5">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href || pathname === `${item.href}/` ||
              (item.href !== "/dashboard/" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                prefetch={false}
                title={collapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
                onMouseEnter={() => setHoveredHref(item.href)}
                onMouseLeave={() => setHoveredHref(null)}
                className={cn(
                  "relative flex items-center rounded-lg py-2 text-sm transition-all duration-150",
                  collapsed ? "justify-center px-2" : "gap-3 px-3",
                  active
                    ? "text-[color:var(--scope-1)] font-medium"
                    : "text-muted-foreground hover:text-foreground",
                  item.desktopOnly && "hidden md:flex",
                )}
              >
                {hoveredHref === item.href && !active && (
                  <motion.span
                    layoutId="sidebar-hover"
                    className="absolute inset-0 rounded-lg bg-muted"
                    transition={{ type: "spring", stiffness: 500, damping: 30 }}
                  />
                )}
                {active && (
                  <motion.span
                    layoutId="sidebar-active"
                    className="absolute inset-0 rounded-lg bg-[color:var(--scope-1)]/10"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                {active && !collapsed && (
                  <span className="absolute left-0 top-1/2 -translate-y-1/2 z-10 h-5 w-[3px] rounded-r-full bg-[color:var(--scope-1)]" />
                )}
                <item.icon className="relative z-10 h-4 w-4 shrink-0" />
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.15 }}
                      className="relative z-10 flex-1 truncate whitespace-nowrap"
                    >
                      {item.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            );
          })}
        </nav>

        {/* Collapse toggle — desktop only; mobile drawer uses the overlay close */}
        <div className="hidden md:block border-t border-border p-2">
          <button
            onClick={() => setCollapsed((v) => !v)}
            className={cn(
              "flex w-full min-h-11 items-center rounded-lg p-2 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors",
              collapsed ? "justify-center min-w-11" : "gap-3 px-3",
            )}
            title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen className="h-4 w-4 shrink-0" /> : <PanelLeftClose className="h-4 w-4 shrink-0" />}
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -8 }}
                  transition={{ duration: 0.15 }}
                  className="text-sm whitespace-nowrap"
                >
                  Collapse
                </motion.span>
              )}
            </AnimatePresence>
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className={cn(
        "flex min-w-0 flex-1 flex-col transition-[margin] duration-300 ml-0",
        collapsed ? "md:ml-16" : "md:ml-56",
      )}>
        {/* Header */}
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background/90 backdrop-blur px-4">
          {/* Mobile hamburger */}
          <button
            className="flex h-11 w-11 md:hidden items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation"
            aria-expanded={mobileOpen}
          >
            <Menu className="h-4 w-4" />
          </button>

          {/* Breadcrumb */}
          {crumb !== "Overview" ? (
            <nav className="hidden items-center gap-1.5 text-sm md:flex" aria-label="Breadcrumb">
              <span className="text-muted-foreground">{SITE_CONFIG.name}</span>
              <ChevronRight className="h-3 w-3 text-muted-foreground" />
              <span className="font-medium text-foreground">{crumb}</span>
            </nav>
          ) : (
            <div className="hidden md:block">
              {title && <span className="text-sm font-semibold text-foreground">{title}</span>}
              {description && <span className="ml-2 text-xs text-muted-foreground">{description}</span>}
            </div>
          )}

          {/* Search trigger */}
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Search"
            className="ml-auto flex items-center gap-2 rounded-lg border border-border bg-muted/40 px-3 py-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Search…</span>
            <kbd className="hidden rounded bg-muted px-1.5 py-0.5 font-mono text-[10px] sm:inline">⌘K</kbd>
          </button>

          <div className="flex items-center gap-1.5">
            <Button variant="outline" size="sm" className="gap-1.5 text-xs hidden sm:flex h-8">
              FY 2024 <ChevronDown className="h-3 w-3" />
            </Button>

            <button
              onClick={(e) => toggleTheme(e)}
              className="flex h-11 w-11 items-center justify-center rounded-lg border border-foreground/[0.08] bg-foreground/[0.04] backdrop-blur-md text-muted-foreground transition-all hover:border-foreground/20 hover:bg-foreground/[0.08] hover:text-foreground hover:shadow-[0_0_12px_color-mix(in_srgb,var(--scope-1)_30%,transparent)]"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>

            <NotificationDropdown />

            <Button variant="outline" size="sm" className="gap-1.5 text-xs hidden sm:flex h-8">
              <Download className="h-3 w-3" /> Export
            </Button>

            <UserMenuDropdown />
          </div>
        </header>

        <main id="main-content" tabIndex={-1} className="relative p-4 sm:p-6 focus:outline-none">
          <DashboardTransition>
            {(title || description) && (
              <div className="mb-4 md:hidden">
                {title && <h1 className="text-lg font-bold text-foreground">{title}</h1>}
                {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
              </div>
            )}
            {children}
          </DashboardTransition>
        </main>
      </div>
    </div>
  );
}
