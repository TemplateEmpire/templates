"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X, Sun, Moon, Settings, LogOut, ChevronDown, Bell } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/providers";
import { DashboardNav } from "./dashboard-nav";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme } = useTheme();

  /* ── Sidebar collapse with localStorage persistence ──────────── */
  const [collapsed, setCollapsed] = useState(false);

  // Read the saved state after hydration so the first render matches the server.
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setCollapsed(localStorage.getItem("crewholt-sidebar-collapsed") === "true");
  }, []);

  /* ── Mobile sidebar ──────────────────────────────────────────── */
  const [sidebarOpen, setSidebarOpen] = useState(false);

  /* ── User dropdown ───────────────────────────────────────────── */
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  /* ── Mounted guard (prevents hydration mismatch on theme icon) ─ */
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  /* ── Content transition mask ─────────────────────────────────── */
  const [maskVisible, setMaskVisible] = useState(false);
  const [maskOpacity, setMaskOpacity] = useState(0);
  const prevPathname = useRef(pathname);

  /* Fade mask out after route change + close menus */
  useEffect(() => {
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      setUserMenuOpen(false);
      setSidebarOpen(false);
      setTimeout(() => {
        setMaskOpacity(0);
        setTimeout(() => setMaskVisible(false), 300);
      }, 50);
    }
  }, [pathname]);

  /* Close user dropdown on outside click */
  useEffect(() => {
    if (!userMenuOpen) return;
    const handler = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [userMenuOpen]);

  /* ── Nav link handler for content-area transition ────────────── */
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href === pathname) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button > 0) return;
    e.preventDefault();
    setSidebarOpen(false);
    setMaskVisible(true);
    requestAnimationFrame(() => setMaskOpacity(1));
    setTimeout(() => router.push(href), 200);
  };

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-(--bg-base)">
      {/* Desktop sidebar */}
      <DashboardNav
        collapsed={collapsed}
        onToggleCollapse={() =>
          setCollapsed((prev) => {
            const next = !prev;
            localStorage.setItem("crewholt-sidebar-collapsed", String(next));
            return next;
          })
        }
        onLinkClick={handleNavClick}
      />

      {/* Mobile sidebar overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <>
            <motion.div
              key="overlay"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-40 bg-(--text-primary)/20 backdrop-blur-sm lg:hidden"
              onClick={() => setSidebarOpen(false)}
              aria-hidden="true"
            />
            <motion.aside
              key="mobile-sidebar"
              initial={{ x: -256 }}
              animate={{ x: 0 }}
              exit={{ x: -256 }}
              transition={{ type: "spring", stiffness: 400, damping: 40 }}
              className="fixed left-0 top-0 z-50 h-full w-64 bg-(--bg-sidebar) border-r border-(--border-default) flex flex-col lg:hidden"
              aria-label="Mobile navigation"
            >
              <button
                onClick={() => setSidebarOpen(false)}
                className="absolute top-3 right-3 p-2 rounded-lg text-(--text-tertiary) hover:bg-(--bg-elevated) min-h-[44px] min-w-[44px] flex items-center justify-center"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
              <DashboardNav mobile onLinkClick={handleNavClick} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Main area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar / header */}
        <header className="flex items-center gap-3 px-5 bg-(--bg-surface) border-b border-(--border-default) shrink-0 h-16">
          {/* Mobile hamburger */}
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg text-(--text-tertiary) hover:bg-(--bg-elevated) min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Open navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          {/* Spacer */}
          <div className="flex-1" />

          {/* Theme toggle — premium slider */}
          <button
            role="switch"
            aria-checked={mounted ? theme === "dark" : false}
            aria-label="Toggle dark mode"
            onClick={(e) => toggleTheme(e)}
            className="relative flex items-center w-14 h-7 rounded-full bg-(--bg-elevated) border border-(--border-default) transition-colors hover:border-(--border-hover) shrink-0"
          >
            <Sun
              className="absolute left-1.5 h-3.5 w-3.5 text-(--text-tertiary)"
              aria-hidden="true"
            />
            <Moon
              className="absolute right-1.5 h-3.5 w-3.5 text-(--text-tertiary)"
              aria-hidden="true"
            />
            <span
              className={cn(
                "absolute top-0.5 h-6 w-6 rounded-full bg-(--brand-rose) shadow-sm transition-transform duration-300 ease-[cubic-bezier(0.25,1,0.5,1)]",
                mounted && theme === "dark" ? "translate-x-[30px]" : "translate-x-0.5",
              )}
              aria-hidden="true"
            />
          </button>

          {/* Notifications bell */}
          <button
            className="relative p-2 rounded-lg text-(--text-tertiary) hover:bg-(--bg-elevated) min-h-[44px] min-w-[44px] flex items-center justify-center"
            aria-label="Notifications"
          >
            <Bell className="h-5 w-5" />
            <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-(--status-error) rounded-full" aria-hidden="true" />
          </button>

          {/* User dropdown */}
          <div ref={userMenuRef} className="relative">
            <button
              onClick={() => setUserMenuOpen((v) => !v)}
              className={cn(
                "flex items-center gap-2.5 px-2 py-1.5 rounded-lg transition-colors min-h-[44px]",
                userMenuOpen ? "bg-(--brand-rose-muted)" : "hover:bg-(--bg-elevated)",
              )}
              aria-expanded={userMenuOpen}
            >
              <span className="sr-only">Account menu</span>
              <div aria-hidden="true" className="w-8 h-8 rounded-full bg-(--brand-rose)/20 flex items-center justify-center text-(--text-primary) font-semibold text-xs shrink-0">
                MT
              </div>
              <div className="hidden sm:block text-left">
                <p className="text-sm font-medium text-(--text-primary) leading-tight">
                  Morgan Torres
                </p>
                <p className="text-[11px] text-(--text-tertiary) leading-tight">
                  HR Director
                </p>
              </div>
              <ChevronDown
                className={cn(
                  "h-3.5 w-3.5 text-(--text-tertiary) transition-transform hidden sm:block",
                  userMenuOpen && "rotate-180",
                )}
              />
            </button>

            <AnimatePresence>
              {userMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 4, scale: 0.97 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 4, scale: 0.97 }}
                  transition={{ duration: 0.12 }}
                  className="absolute right-0 top-full mt-2 w-56 bg-(--bg-surface) border border-(--border-default) rounded-xl shadow-xl py-1.5 z-50"
                >
                  <div className="px-4 py-2.5 border-b border-(--border-default) mb-1">
                    <p className="text-sm font-medium text-(--text-primary)">Morgan Torres</p>
                    <p className="text-xs text-(--text-tertiary)">HR Director</p>
                  </div>
                  <Link
                    href="/dashboard/settings/"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-3 px-4 py-2.5 text-sm text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) transition-colors"
                  >
                    <Settings className="h-4 w-4 shrink-0" aria-hidden="true" />
                    Settings
                  </Link>
                  <div className="border-t border-(--border-default) mt-1 pt-1">
                    <Link
                      href="/login/"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-3 px-4 py-2.5 text-sm text-(--text-secondary) hover:text-(--text-primary) hover:bg-(--bg-elevated) transition-colors"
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

        {/* Scrollable content area */}
        <div className="flex-1 overflow-hidden min-h-0 flex flex-col">
          <main
            id="main-content"
            // The page scrolls inside <main>, so keyboard users need to be able to focus it.
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
            tabIndex={0}
            className="relative h-full overflow-y-auto overscroll-contain outline-none"
            data-lenis-prevent
            style={{ scrollbarGutter: "stable" }}
          >
            {children}

            {/* Localized page transition mask — inside main only */}
            {maskVisible && (
              <div
                className="absolute inset-0 z-[100] bg-(--bg-base) pointer-events-none transition-opacity duration-200 ease-in-out"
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
