"use client";

import { useState, useEffect, useRef, useCallback, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  LayoutDashboard, BarChart3, Puzzle, Settings, Bell, Menu, X, Sun, Moon,
  PanelLeftClose, PanelLeftOpen, Workflow, Users, Mail, Zap, Search,
  Calendar, MessageSquare, Beaker, FileText, LogOut, ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Logo } from "@/components/ui/logo";
import { useTheme } from "@/components/providers";
import { useFocusTrap } from "@/hooks/use-focus-trap";
import { SITE_CONFIG } from "@/config/site";

const NAV_ITEMS = [
  { href: "/dashboard/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/dashboard/analytics/", label: "Analytics", icon: BarChart3 },
  { href: "/dashboard/campaigns/", label: "Campaigns", icon: Workflow },
  { href: "/dashboard/email-builder/", label: "Email Builder", icon: Mail },
  { href: "/dashboard/automations/", label: "Automations", icon: Zap },
  { href: "/dashboard/audiences/", label: "Audiences", icon: Users },
  { href: "/dashboard/ab-testing/", label: "A/B Testing", icon: Beaker },
  { href: "/dashboard/seo/", label: "SEO", icon: Search },
  { href: "/dashboard/social-media/", label: "Social", icon: MessageSquare },
  { href: "/dashboard/content-calendar/", label: "Calendar", icon: Calendar },
  { href: "/dashboard/reports/", label: "Reports", icon: FileText },
  { href: "/dashboard/deliverability/", label: "Deliverability", icon: ShieldCheck },
  { href: "/dashboard/integrations/", label: "Integrations", icon: Puzzle },
  { href: "/dashboard/settings/", label: "Settings", icon: Settings },
];


function ThemeSlider() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const isDark = resolvedTheme === "dark";
  return (
    <button
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={toggleTheme}
      className="relative w-14 h-8 rounded-full bg-(--muted) border border-(--border) transition-colors duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg)"
    >
      <motion.span
        className="absolute top-1 left-1 w-6 h-6 rounded-full bg-(--card) border border-(--border) shadow-sm flex items-center justify-center"
        animate={{ x: isDark ? 22 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={isDark ? "moon" : "sun"}
            initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
            transition={{ duration: 0.15 }}
          >
            {isDark ? <Moon size={12} className="text-(--primary)" /> : <Sun size={12} className="text-(--primary)" />}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  );
}

/** User dropdown menu for the dashboard header */
function UserDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(panelRef, open);
  const pathname = usePathname();

  // Close on outside click
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    if (open) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [open]);

  // Escape key closes dropdown
  useEffect(() => {
    if (!open) return;
    const handler = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [open]);

  // Close on route change — the pathname is an external navigation signal
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => { setOpen(false); }, [pathname]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="min-h-11 min-w-11 rounded-full bg-(--primary) flex items-center justify-center text-(--primary-fg) text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg)"
        aria-haspopup="true"
        aria-expanded={open}
      >
        <span aria-hidden="true">AC</span>
        <span className="sr-only">Account menu</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label="User menu"
            tabIndex={-1}
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-(--card) border border-(--border) shadow-lg overflow-hidden z-50"
          >
            <div className="px-4 py-3 border-b border-(--border)">
              <p className="text-sm font-semibold text-(--fg)">Sarah Whitmore</p>
              <p className="text-xs text-(--muted-fg)">VP Growth</p>
            </div>
            <div className="py-1">
              <Link
                href="/dashboard/settings/"
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-(--fg) hover:bg-(--muted) transition-colors"
                onClick={() => setOpen(false)}
              >
                <Settings size={16} className="text-(--muted-fg)" />
                Settings
              </Link>
              <button
                className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-(--destructive) hover:bg-(--muted) transition-colors"
                onClick={() => setOpen(false)}
              >
                <LogOut size={16} />
                Sign out
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onClose?: () => void;
  onLinkClick?: (e: React.MouseEvent<HTMLAnchorElement>, href: string) => void;
}

function Sidebar({ collapsed = false, onToggleCollapse, onClose, onLinkClick }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside className="flex flex-col bg-transparent h-full">
      <Logo
        collapsed={collapsed}
        animated
        small
        className="px-4 h-16"
      />
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto" aria-label="Dashboard navigation">
        {NAV_ITEMS.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={(e) => {
                if (onLinkClick) onLinkClick(e, item.href);
                if (onClose) onClose();
              }}
              className={cn(
                "relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors",
                collapsed && "justify-center px-0",
                isActive
                  ? "text-(--accent-fg)"
                  : "text-(--muted-fg) hover:text-(--fg) hover:bg-(--muted)"
              )}
              aria-current={isActive ? "page" : undefined}
              title={collapsed ? item.label : undefined}
            >
              {isActive && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-xl bg-(--accent)"
                  transition={{ type: "spring", stiffness: 400, damping: 35 }}
                />
              )}
              <item.icon size={18} className="relative z-10 shrink-0" />
              <AnimatePresence>
                {!collapsed && (
                  <motion.span
                    initial={false}
                    animate={{ opacity: 1, width: "auto" }}
                    exit={{ opacity: 0, width: 0 }}
                    transition={{ duration: 0.2 }}
                    className="relative z-10 overflow-hidden whitespace-nowrap"
                  >
                    {item.label}
                  </motion.span>
                )}
              </AnimatePresence>
            </Link>
          );
        })}
      </nav>
      <div className="px-3 py-4 space-y-3">
        <div className={cn(
          "flex items-center gap-3 p-2 rounded-lg hover:bg-(--muted) transition-colors cursor-pointer",
          collapsed && "justify-center p-0"
        )}>
          <div className="w-8 h-8 rounded-full bg-(--primary) flex items-center justify-center text-(--primary-fg) text-xs font-bold shrink-0">
            AC
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div
                initial={false}
                animate={{ opacity: 1, width: "auto" }}
                exit={{ opacity: 0, width: 0 }}
                transition={{ duration: 0.2 }}
                className="min-w-0 overflow-hidden"
              >
                <p className="text-sm font-medium text-(--fg) truncate">Sarah Whitmore</p>
                <p className="text-xs text-(--muted-fg) truncate">{SITE_CONFIG.demoUser.email}</p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Collapse toggle — desktop only */}
        {onToggleCollapse && (
          <button
            onClick={onToggleCollapse}
            className="hidden md:flex items-center justify-center w-full py-2.5 rounded-lg text-(--muted-fg) hover:bg-(--muted) hover:text-(--fg) transition-colors min-h-[44px]"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? <PanelLeftOpen size={18} /> : <PanelLeftClose size={18} />}
          </button>
        )}
      </div>
    </aside>
  );
}

const SIDEBAR_KEY = "sidebar-collapsed";

export function DashboardShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);

  // Read the saved state after hydration so the first render matches the server.
  useEffect(() => {
    try {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCollapsed(localStorage.getItem(SIDEBAR_KEY) === "true");
    } catch {
      /* storage denied: keep the sidebar open */
    }
  }, []);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const mobileSidebarRef = useRef<HTMLDivElement>(null);
  useFocusTrap(mobileSidebarRef, sidebarOpen);

  const handleToggleCollapse = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try { localStorage.setItem(SIDEBAR_KEY, String(next)); } catch { /* noop */ }
      return next;
    });
  }, []);
  const pathname = usePathname();
  const router = useRouter();

  // Mask Transition State
  const [maskVisible, setMaskVisible] = useState(false);
  const [maskOpacity, setMaskOpacity] = useState(0);
  const prevPathname = useRef(pathname);

  // Fade mask out after route updates
  useEffect(() => {
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      // Double-rAF lets the new page paint behind the mask before we reveal it
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setMaskOpacity(0);
          setTimeout(() => setMaskVisible(false), 250);
        });
      });
    }
  }, [pathname]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href === pathname) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    e.preventDefault();
    setMaskVisible(true);
    requestAnimationFrame(() => setMaskOpacity(1));

    // Push route after mask is fully opaque
    setTimeout(() => {
      router.push(href);
    }, 250);
  };

  // Escape key closes overlays
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        if (sidebarOpen) { setSidebarOpen(false); return; }
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [sidebarOpen]);

  // Dynamic title based on route structure
  const route = pathname.replace(/\/$/, "");
  const title = route === "/dashboard" ? "Dashboard"
    : route === "/dashboard/analytics" ? "Deep Analytics"
    : route === "/dashboard/campaigns" ? "Campaigns & Flows"
    : route === "/dashboard/email-builder" ? "Email Builder"
    : route === "/dashboard/automations" ? "Automation Workflows"
    : route === "/dashboard/audiences" ? "Audience Intelligence"
    : route === "/dashboard/ab-testing" ? "A/B Testing"
    : route === "/dashboard/seo" ? "SEO Intelligence"
    : route === "/dashboard/social-media" ? "Social Media"
    : route === "/dashboard/content-calendar" ? "Content Calendar"
    : route === "/dashboard/reports" ? "Reports & Exports"
    : route === "/dashboard/deliverability" ? "Deliverability"
    : route === "/dashboard/integrations" ? "Integrations"
    : route === "/dashboard/settings" ? "Settings"
    : "Dashboard";

  return (
    <div className="flex h-[100dvh] bg-(--bg) overflow-hidden">
      {/* Desktop sidebar */}
      <div
        className={cn(
          "hidden md:flex shrink-0 transition-[width] duration-300 ease-[cubic-bezier(0.25,1,0.5,1)] overflow-hidden",
          collapsed ? "md:w-16" : "md:w-48"
        )}
      >
        <Sidebar
          collapsed={collapsed}
          onToggleCollapse={handleToggleCollapse}
          onLinkClick={handleNavClick}
        />
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <button
            type="button"
            aria-hidden="true"
            tabIndex={-1}
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
          />
          <div ref={mobileSidebarRef} tabIndex={-1} className="relative flex w-64 flex-col">
            <Sidebar onClose={() => setSidebarOpen(false)} onLinkClick={handleNavClick} />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-16 flex items-center gap-4 pl-4 md:pl-0 pr-4 sm:pr-4 md:pr-5 shrink-0">
          <button
            className="md:hidden min-h-11 min-w-11 rounded-lg flex items-center justify-center text-(--muted-fg) hover:text-(--fg) hover:bg-(--muted) transition-colors"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
            aria-expanded={sidebarOpen}
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <h1 className="flex-1 text-lg font-semibold text-(--fg) font-display">{title}</h1>
          <div className="flex items-center gap-3">
            <ThemeSlider />
            <button
              className="min-h-11 min-w-11 rounded-lg flex items-center justify-center text-(--muted-fg) hover:text-(--fg) hover:bg-(--muted) transition-colors relative"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-(--primary) rounded-full" aria-hidden="true" />
            </button>
            <UserDropdown />
          </div>
        </header>

        <div className="flex-1 overflow-hidden pl-4 md:pl-0 pr-3 pb-3 md:pr-5 md:pb-5 pt-0">
          {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scroll container: focusable so the keyboard can scroll it */}
          <main id="main-content" data-lenis-prevent tabIndex={0} className="h-full overflow-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--ring) p-4 md:p-6 bg-(--card) border border-(--border) rounded-2xl shadow-sm relative">
            {children}
            
            {/* Localized Page Transition Mask */}
            {maskVisible && (
              <div 
                className="absolute inset-0 z-[100] bg-(--card) pointer-events-none"
                style={{
                  opacity: maskOpacity,
                  transition: "opacity 250ms cubic-bezier(0.22, 1, 0.36, 1)",
                }}
                aria-hidden="true"
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
