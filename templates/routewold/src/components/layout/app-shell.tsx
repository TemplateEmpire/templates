"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { AppNav } from "@/components/layout/app-nav";
import { DashboardTopbar } from "@/components/layout/dashboard-topbar";
import { useFocusTrap } from "@/lib/use-focus-trap";

/*
 * AppShell — dashboard chrome for /app/* routes.
 *
 * Layout:
 *   ┌───────────┬───────────────────────────────┐
 *   │           │  DashboardTopbar   (sticky)   │
 *   │  AppNav   ├───────────────────────────────┤
 *   │  (h-dvh)  │  <main> padded scroll region  │
 *   │           │                               │
 *   └───────────┴───────────────────────────────┘
 *
 * Marketing navbar is intentionally NOT rendered here — the sidebar owns
 * the brand, the topbar carries search/theme/user. Mobile gets a Menu
 * trigger in the topbar that opens the sidebar as an animated drawer.
 */

const SIDEBAR_KEY = "routewold-sidebar-collapsed";

interface AppShellProps {
  children: React.ReactNode;
}

export function AppShell({ children }: AppShellProps) {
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
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileNavRef = useRef<HTMLDivElement | null>(null);
  const pathname = usePathname();

  // Focus trap for mobile navigation drawer (WCAG 2.2 SC 2.1.2).
  useFocusTrap(mobileNavRef, mobileOpen);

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

  /* Close mobile drawer on route change and Escape. */
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!mobileOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", handler);
    return () => document.removeEventListener("keydown", handler);
  }, [mobileOpen]);

  return (
    <div className="flex h-dvh overflow-hidden bg-[var(--bg-deep)]">
      {/* ── Desktop sidebar ─────────────────────────────────────────── */}
      <div className="hidden md:flex">
        <AppNav
          collapsed={collapsed}
          onToggleCollapse={handleToggleCollapse}
        />
      </div>

      {/* ── Mobile drawer ──────────────────────────────────────────── */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileOpen(false)}
              className="fixed inset-0 z-40 bg-[var(--bg-deep)]/70 backdrop-blur-sm md:hidden"
              aria-hidden="true"
            />
            <motion.div
              ref={mobileNavRef}
              role="dialog"
              aria-modal="true"
              aria-label="App navigation"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 300, damping: 34 }}
              className="fixed inset-y-0 left-0 z-50 flex md:hidden"
            >
              <AppNav collapsed={false} onToggleCollapse={handleToggleCollapse} />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* ── Main column ────────────────────────────────────────────── */}
      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardTopbar onOpenMobileNav={() => setMobileOpen(true)} />
        <main
          id="main-content"
          // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scroll container: focusable so the keyboard can scroll it
          tabIndex={0}
          className="flex-1 overflow-y-auto overflow-x-hidden outline-none"
        >
          <div className="mx-auto max-w-[1440px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
