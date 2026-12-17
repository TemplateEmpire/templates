"use client";

import { useState, useEffect, useRef, useCallback, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "motion/react";
import {
  Bell,
  Menu,
  X,
  Sun,
  Moon,
  Settings,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/components/providers";
import { DashboardNav } from "@/components/layout/dashboard-nav";

/* ─── Theme Slider Switch ──────────────────────────────────────── */

function ThemeSlider() {
  const { resolvedTheme, toggleTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  const isDark = resolvedTheme === "dark";

  return (
    <button
      role="switch"
      aria-checked={isDark}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      onClick={(e) => toggleTheme(e)}
      className={cn(
        "relative w-14 h-8 rounded-full border transition-colors duration-300",
        "bg-(--bg-elevated) border-(--border-default)",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-indigo) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-base)",
      )}
    >
      <motion.span
        className="absolute top-1 left-1 w-6 h-6 rounded-full bg-(--bg-surface) border border-(--border-default) shadow-sm flex items-center justify-center"
        animate={{ x: mounted && isDark ? 22 : 0 }}
        transition={{ type: "spring", stiffness: 500, damping: 30 }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={mounted && isDark ? "moon" : "sun"}
            initial={{ opacity: 0, rotate: -90, scale: 0.5 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            exit={{ opacity: 0, rotate: 90, scale: 0.5 }}
            transition={{ duration: 0.15 }}
          >
            {mounted && isDark ? (
              <Moon size={12} className="text-(--brand-accent-text)" />
            ) : (
              <Sun size={12} className="text-(--brand-accent-text)" />
            )}
          </motion.span>
        </AnimatePresence>
      </motion.span>
    </button>
  );
}

/* ─── User Dropdown ────────────────────────────────────────────── */

function UserDropdown() {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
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

  // Close on route change
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpen(false);
  }, [pathname]);

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="w-8 h-8 rounded-full bg-(--brand-indigo) flex items-center justify-center text-white text-xs font-bold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-indigo) focus-visible:ring-offset-2 focus-visible:ring-offset-(--bg-base)"
        aria-haspopup="true"
        aria-expanded={open}
      >
        <span aria-hidden="true">AP</span>
        <span className="sr-only">User menu</span>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.95 }}
            transition={{ duration: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="absolute right-0 top-full mt-2 w-56 rounded-xl bg-(--bg-surface) border border-(--border-default) shadow-lg overflow-hidden z-50"
          >
            <div className="px-4 py-3 border-b border-(--border-default)">
              <p className="text-sm font-semibold text-(--text-primary)">
                Anya Patel
              </p>
              <p className="text-xs text-(--text-secondary)">
                Learning Admin
              </p>
            </div>
            <div className="py-1">
              <Link
                href="/dashboard/settings/"
                className="flex items-center gap-2 px-4 py-2.5 text-sm text-(--text-primary) hover:bg-(--bg-elevated) transition-colors"
                onClick={() => setOpen(false)}
              >
                <Settings size={16} className="text-(--text-secondary)" />
                Settings
              </Link>
              <button
                className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-(--status-error) hover:bg-(--bg-elevated) transition-colors"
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

/* ─── Dashboard Shell ──────────────────────────────────────────── */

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
  const pathname = usePathname();
  const router = useRouter();

  const handleToggleCollapse = useCallback(() => {
    setCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_KEY, String(next));
      } catch {
        /* noop */
      }
      return next;
    });
  }, []);

  /* ── Mask Transition State ───────────────────────────────────── */
  const [maskVisible, setMaskVisible] = useState(false);
  const [maskOpacity, setMaskOpacity] = useState(0);
  const prevPathname = useRef(pathname);

  // Fade mask out after route updates
  useEffect(() => {
    if (pathname !== prevPathname.current) {
      prevPathname.current = pathname;
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setMaskOpacity(0);
          setTimeout(() => setMaskVisible(false), 250);
        });
      });
    }
  }, [pathname]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    if (href === pathname) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

    e.preventDefault();
    setMaskVisible(true);
    requestAnimationFrame(() => setMaskOpacity(1));

    setTimeout(() => {
      router.push(href);
    }, 250);
  };

  /* ── Dynamic title based on route ────────────────────────────── */
  const route = pathname.replace(/\/$/, "");
  const title =
    route === "/dashboard"
      ? "Dashboard"
      : route === "/dashboard/catalog"
        ? "Course Catalogue"
        : route === "/dashboard/skill-matrix"
          ? "Skill Matrix"
          : route === "/dashboard/course-builder"
            ? "Course Builder"
            : route === "/dashboard/roster"
              ? "Student Roster"
              : route === "/dashboard/gradebook"
                ? "Gradebook"
                : route === "/dashboard/assessments"
                  ? "Assessments"
                  : route === "/dashboard/credentials"
                    ? "Credentials"
                    : route === "/dashboard/forums"
                      ? "Forums"
                      : route === "/dashboard/videos"
                        ? "Video Library"
                        : route === "/dashboard/analytics"
                          ? "Analytics"
                          : route === "/dashboard/certificates"
                            ? "Certificates"
                            : route === "/dashboard/settings"
                              ? "Settings"
                              : "Dashboard";

  return (
    <div className="flex h-[100dvh] overflow-hidden bg-(--bg-base)">
      {/* Desktop sidebar */}
      <DashboardNav
        collapsed={collapsed}
        onToggleCollapse={handleToggleCollapse}
        onLinkClick={handleNavClick}
      />

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/50"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
          <div className="relative flex w-64 flex-col bg-(--bg-surface) border-r border-(--border-default)">
            <DashboardNav
              onClose={() => setSidebarOpen(false)}
              onLinkClick={handleNavClick}
            />
          </div>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top bar */}
        <header className="h-14 flex items-center gap-4 px-4 lg:px-6 shrink-0 border-b border-(--border-default) bg-(--bg-surface)">
          <button
            className="lg:hidden w-9 h-9 rounded-lg flex items-center justify-center text-(--text-tertiary) hover:text-(--text-primary) hover:bg-(--bg-elevated) transition-colors"
            onClick={() => setSidebarOpen(true)}
            aria-label="Open navigation"
          >
            {sidebarOpen ? (
              <X size={20} aria-hidden="true" />
            ) : (
              <Menu size={20} aria-hidden="true" />
            )}
          </button>
          <p className="flex-1 text-lg font-semibold text-(--text-primary)">
            {title}
          </p>
          <div className="flex items-center gap-3">
            <ThemeSlider />
            <button
              className="w-9 h-9 rounded-lg flex items-center justify-center text-(--text-tertiary) hover:text-(--text-primary) hover:bg-(--bg-elevated) transition-colors relative"
              aria-label="Notifications"
            >
              <Bell size={18} aria-hidden="true" />
              <span
                className="absolute top-1.5 right-1.5 w-2 h-2 bg-(--brand-indigo) rounded-full"
                aria-hidden="true"
              />
            </button>
            <UserDropdown />
          </div>
        </header>

        <main
          id="main-content"
          className="flex-1 overflow-auto relative"
          tabIndex={-1}
        >
          {children}

          {/* Localized Page Transition Mask */}
          {maskVisible && (
            <div
              className="absolute inset-0 z-[100] bg-(--bg-base) pointer-events-none"
              style={{
                opacity: maskOpacity,
                transition:
                  "opacity 250ms cubic-bezier(0.22, 1, 0.36, 1)",
              }}
              aria-hidden="true"
            />
          )}
        </main>
      </div>
    </div>
  );
}
