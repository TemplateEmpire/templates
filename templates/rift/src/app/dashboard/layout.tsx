"use client";

import { usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { getBreadcrumb } from "@/app/dashboard/_config/nav";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardTransition } from "@/lib/animations/dashboard-transition";
import { MotionScope } from "@/components/layout/motion-scope";
import { useInertBackground } from "@/hooks/use-inert-background";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);      // mobile drawer
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const drawerGroupRef = useRef<HTMLDivElement>(null);

  // Sync from localStorage after mount to avoid hydration mismatch.
  // localStorage can throw in privacy-restricted contexts; on failure we
  // accept the SSR default (collapsed=false) for this session.
  useEffect(() => {
    let stored: string | null = null;
    try { stored = localStorage.getItem('sidebar-collapsed'); }
    catch { /* storage denied */ }
    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe hydration sync
    if (stored === 'true') setSidebarCollapsed(true);
  }, []);
  const breadcrumb = getBreadcrumb(pathname);

  // Modal isolation: when the mobile drawer is open, mark the main content
  // area inert + aria-hidden. We pass a wrapper ref containing BOTH the
  // backdrop and the sidebar so neither becomes inert (otherwise the
  // tap-backdrop-to-close gesture would stop firing — Codex P1 catch on
  // review).
  useInertBackground(drawerGroupRef, sidebarOpen);

  // MotionScope wraps the dashboard sub-tree so DashboardSidebar (raw
  // motion.* with layoutId / AnimatePresence) honours prefers-reduced-
  // motion via MotionConfig reducedMotion="user". Scoping here (rather
  // than at root) avoids pulling MotionConfig into routes that don't
  // need it. Note that marketing routes still bundle the Motion runtime
  // via the shared Navbar's `layoutId` underline, so the bundle-size win
  // applies primarily to the auth tree (login/register/forgot-password),
  // which is genuinely motion-free.
  return (
    <MotionScope>
    <div className="flex h-[100dvh] overflow-hidden bg-(--bg-deep)">
      {/* Drawer group (backdrop + sidebar). The wrapper takes no layout
          space — both children are `fixed`-positioned — but it gives us a
          single ref to hand to useInertBackground so the dismiss controls
          (backdrop tap, sidebar focus trap) stay interactive. */}
      <div ref={drawerGroupRef} className="contents">
        {/* Mobile overlay */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 lg:hidden"
            onClick={() => setSidebarOpen(false)}
            onKeyDown={(e) => { if (e.key === "Escape") setSidebarOpen(false); }}
            role="button"
            aria-label="Close sidebar navigation"
            tabIndex={0}
          />
        )}

        <DashboardSidebar
          sidebarOpen={sidebarOpen}
          collapsed={sidebarCollapsed}
          onClose={() => setSidebarOpen(false)}
          onToggleCollapse={() => setSidebarCollapsed((prev) => {
            const next = !prev;
            try { localStorage.setItem('sidebar-collapsed', String(next)); }
            catch { /* storage denied — choice persists for the session only */ }
            return next;
          })}
        />
      </div>

      {/* Main */}
      <div
        className={`flex flex-1 flex-col overflow-hidden transition-[margin] duration-300 ${
          sidebarCollapsed ? "lg:ml-16" : "lg:ml-64"
        }`}
      >
        <DashboardHeader
          breadcrumb={breadcrumb}
          onOpenSidebar={() => setSidebarOpen(true)}
        />

        {/* Page content — overlay transition clipped to content area (header + sidebar stay static) */}
        {/* eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- scroll container: focusable so the keyboard can scroll it */}
        <main id="main-content" tabIndex={0} className="relative flex-1 overflow-y-auto p-6 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--brand-accent)" data-lenis-prevent>
          <DashboardTransition>
            {children}
          </DashboardTransition>
        </main>
      </div>

    </div>
    </MotionScope>
  );
}
