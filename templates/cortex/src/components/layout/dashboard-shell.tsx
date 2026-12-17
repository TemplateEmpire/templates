"use client";

/* DEMO_CONTENT
 * Dashboard shell with navigation, top bar, and a demo profile (Alex,
 * alex@cortex.example). The profile email is a placeholder fixture so the
 * Settings UI has populated state in the demo build. Replace with a
 * real authenticated profile + persisted preferences backend before
 * production use.
 */
import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Moon,
  Settings,
  Sun,
  X,
} from "lucide-react";
import { DashboardNav } from "@/components/layout/dashboard-nav";
import { useTheme } from "@/components/providers";
import { cn } from "@/lib/utils";
import { useFocusTrap } from "@/hooks/use-focus-trap";

const DashboardParticles = dynamic(
  () =>
    import("@/components/ui/dashboard-particles").then(
      (m) => m.DashboardParticles,
    ),
  { ssr: false },
);

const SIDEBAR_KEY = "cortex-sidebar-collapsed";

interface DashboardShellProps {
  children: React.ReactNode;
}

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme, setTheme } = useTheme();

  /* ── Sidebar collapse with localStorage persistence ─────────── */
  const [collapsed, setCollapsed] = useState(false);

  // Read the saved state after hydration so the first render matches the server.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(localStorage.getItem(SIDEBAR_KEY) === "true");
  }, []);

  function handleToggleCollapse() {
    setCollapsed((prev) => {
      const next = !prev;
      localStorage.setItem(SIDEBAR_KEY, String(next));
      return next;
    });
  }

  /* ── Mobile sidebar ─────────────────────────────────────────── */
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileSidebarRef = useRef<HTMLElement>(null);
  useFocusTrap(mobileSidebarRef, mobileOpen);

  /* ── Close mobile overlay on Escape ──────────────────────────── */
  useEffect(() => {
    if (!mobileOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setMobileOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [mobileOpen]);

  /* ── User dropdown ──────────────────────────────────────────── */
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const userPanelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(userPanelRef, userMenuOpen);

  useEffect(() => {
    if (!userMenuOpen) return;
    function handler(e: MouseEvent) {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [userMenuOpen]);

  useEffect(() => {
    if (!userMenuOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setUserMenuOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [userMenuOpen]);

  /* ── Notification bell (decorative) ─────────────────────────── */
  const [notifOpen, setNotifOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const notifPanelRef = useRef<HTMLDivElement>(null);
  useFocusTrap(notifPanelRef, notifOpen);

  useEffect(() => {
    if (!notifOpen) return;
    function handler(e: MouseEvent) {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [notifOpen]);

  useEffect(() => {
    if (!notifOpen) return;
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") setNotifOpen(false);
    }
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [notifOpen]);

  /* ── Page transition overlay (clipped to main) ──────────────── */
  const [maskVisible, setMaskVisible] = useState(false);
  const [maskOpacity, setMaskOpacity] = useState(0);
  const prevPathname = useRef(pathname);

  useEffect(() => {
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      setUserMenuOpen(false);
      setNotifOpen(false);
      setMobileOpen(false);
      setTimeout(() => {
        setMaskOpacity(0);
        setTimeout(() => setMaskVisible(false), 200);
      }, 50);
    }
  }, [pathname]);

  function handleNavClick(e: React.MouseEvent<HTMLAnchorElement>, href: string) {
    if (href === pathname) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    e.preventDefault();
    setMobileOpen(false);
    setMaskVisible(true);
    requestAnimationFrame(() => setMaskOpacity(1));
    setTimeout(() => router.push(href), 180);
  }

  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- hydration guard
  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === "dark";

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-(--bg-deep) relative">
      <DashboardParticles />

      {/* Desktop sidebar */}
      <DashboardNav
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
        onLinkClick={handleNavClick}
      />

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              key="mob-overlay"
              initial={false}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-(--bg-deep)/40 backdrop-blur-sm lg:hidden"
              onClick={() => setMobileOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              key="mob-sidebar"
              ref={mobileSidebarRef}
              role="dialog"
              aria-modal="true"
              tabIndex={-1}
              initial={false}
              animate={{ x: 0 }}
              exit={{ x: -256 }}
              transition={{ type: "spring", stiffness: 400, damping: 40 }}
              className="fixed left-0 top-0 z-50 h-full w-56 bg-(--bg-panel) border-r border-(--border-default) flex flex-col lg:hidden"
              aria-label="Mobile navigation"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-3 right-3 min-h-11 min-w-11 p-2 rounded-md text-(--text-secondary) hover:bg-(--bg-elevated)"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
              <DashboardNav
                collapsed={false}
                onToggleCollapse={handleToggleCollapse}
                onLinkClick={handleNavClick}
                isMobile
              />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10">
        {/* Dashboard header bar */}
        <header className="flex items-center gap-3 px-4 lg:px-5 h-14 shrink-0 border-b border-(--border-default) bg-(--bg-panel)/80 backdrop-blur-md">
          {/* Mobile hamburger */}
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden min-h-11 min-w-11 p-2 rounded-md text-(--text-secondary) hover:bg-(--bg-elevated)"
            aria-label="Open navigation menu"
            aria-expanded={mobileOpen}
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="flex-1" />

          {/* Theme toggle — premium slider */}
          <button
            role="switch"
            aria-checked={isDark}
            aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
            onClick={(e) => setTheme(isDark ? "light" : "dark", e)}
            className={cn(
              "relative inline-flex h-7 w-[52px] shrink-0 items-center rounded-full border transition-colors duration-200",
              isDark
                ? "border-(--border-accent) bg-(--bg-elevated)"
                : "border-(--border-default) bg-(--bg-elevated)",
            )}
          >
            <span
              className={cn(
                "pointer-events-none flex h-5 w-5 items-center justify-center rounded-full shadow-sm transition-transform duration-200",
                isDark
                  ? "translate-x-[26px] bg-(--brand-violet)"
                  : "translate-x-[3px] bg-(--brand-amber)",
              )}
            >
              {mounted && (
                isDark
                  ? <Moon className="h-3 w-3 text-(--bg-deep)" />
                  : <Sun className="h-3 w-3 text-(--bg-deep)" />
              )}
            </span>
          </button>

          {/* Notification bell */}
          <div ref={notifRef} className="relative">
            <button
              onClick={() => setNotifOpen((v) => !v)}
              className="relative min-h-11 min-w-11 p-2 rounded-md text-(--text-secondary) hover:bg-(--bg-elevated) transition-colors"
              aria-label="Notifications"
              aria-expanded={notifOpen}
            >
              <Bell className="h-4.5 w-4.5" />
              <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-(--status-error) rounded-full" aria-hidden="true" />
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
                  className="absolute right-0 top-full mt-2 w-72 bg-(--bg-surface) border border-(--border-default) rounded-lg shadow-xl z-50 overflow-hidden"
                >
                  <div className="flex items-center justify-between px-4 py-3 border-b border-(--border-default)">
                    <p className="text-sm font-semibold text-(--text-primary)">Notifications</p>
                    <span className="text-[10px] font-semibold text-(--brand-violet) bg-(--brand-violet-muted) px-2 py-0.5 rounded-full">2 new</span>
                  </div>
                  <ul className="divide-y divide-(--border-default) max-h-72 overflow-y-auto" data-lenis-prevent>
                    {[
                      { title: "Agent deploy complete", desc: "research-agent-v3 is now live", time: "12 min ago", unread: true },
                      { title: "Approval required", desc: "billing-agent requested write access", time: "1 hr ago", unread: true },
                      { title: "Weekly digest", desc: "42 runs, 99.2% success rate", time: "1 day ago", unread: false },
                    ].map((n, i) => (
                      <li key={i} className={cn("px-4 py-3 hover:bg-(--bg-elevated) transition-colors cursor-pointer", n.unread && "bg-(--brand-violet-muted)/30")}>
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-medium text-(--text-primary) truncate">{n.title}</p>
                          {n.unread && <span className="w-1.5 h-1.5 rounded-full bg-(--brand-violet) shrink-0" />}
                        </div>
                        <p className="text-xs text-(--text-secondary) truncate mt-0.5">{n.desc}</p>
                        <p className="text-[10px] text-(--text-tertiary) mt-1">{n.time}</p>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* User dropdown */}
          <div ref={userMenuRef} className="relative">
            <button
              onClick={() => setUserMenuOpen((v) => !v)}
              className={cn(
                "flex items-center gap-2 px-2 py-1.5 rounded-md transition-colors",
                userMenuOpen ? "bg-(--brand-violet-muted)" : "hover:bg-(--bg-elevated)",
              )}
              aria-expanded={userMenuOpen}
            >
              <span className="sr-only">Account menu</span>
              <div aria-hidden="true" className="w-7 h-7 rounded-full bg-(--brand-violet-muted) border border-(--border-accent) flex items-center justify-center text-(--brand-violet) font-semibold text-[11px] shrink-0">
                AK
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-(--text-primary) leading-tight">Alex Kim</p>
                <p className="text-[10px] text-(--text-tertiary) leading-tight">Platform Admin</p>
              </div>
              <ChevronDown className={cn("h-3 w-3 text-(--text-tertiary) transition-transform hidden sm:block", userMenuOpen && "rotate-180")} />
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  ref={userPanelRef}
                  role="dialog"
                  aria-modal="true"
                  aria-label="Account menu"
                  tabIndex={-1}
                  initial={{ opacity: 0, y: 4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.12 }}
                  className="absolute right-0 top-full mt-2 w-52 bg-(--bg-surface) border border-(--border-default) rounded-lg shadow-xl py-1 z-50"
                >
                  <div className="px-4 py-2.5 border-b border-(--border-default) mb-1">
                    <p className="text-sm font-medium text-(--text-primary)">Alex Kim</p>
                    <p className="text-xs text-(--text-tertiary)">alex@cortex.example</p>
                  </div>
                  <Link
                    href="/dashboard/settings/"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2 text-sm text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) transition-colors"
                  >
                    <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Settings
                  </Link>
                  <div className="border-t border-(--border-default) mt-1 pt-1">
                    <Link
                      href="/login/"
                      className="flex items-center gap-3 px-4 py-2 text-sm text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) transition-colors"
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

        {/* Scrollable main content */}
        <main
          id="main-content"
          // The page scrolls inside <main>, so keyboard users need to be able to focus it.
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
          tabIndex={0}
          data-lenis-prevent
          className="relative flex-1 overflow-y-auto"
        >
          {children}

          {/* Page transition overlay clipped to main */}
          {maskVisible && (
            <div
              className="dash-transition-overlay"
              style={{ opacity: maskOpacity }}
              aria-hidden="true"
            />
          )}
        </main>
      </div>
    </div>
  );
}
