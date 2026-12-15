/* DEMO_CONTENT */
/*
 * Dashboard layout shell: fake user object + nav config rendered in the
 * sidebar/topbar. Replace fake user (name, email, avatar, plan tier) with
 * real session data wired to your auth backend, and update NAV_ITEMS to
 * match your real route map. See DEMO_CONTENT.md for the full list.
 */

"use client";

import { usePathname } from "next/navigation";
import { CommandPalette } from "@/components/dashboard/CommandPalette";
import { useState, useEffect, useRef } from "react";
import { getBreadcrumb } from "@/app/dashboard/_config/nav";
import { DashboardSidebar } from "@/components/dashboard/DashboardSidebar";
import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DashboardTransition } from "@/lib/animations/dashboard-transition";
import { MotionScope } from "@/components/layout/motion-scope";

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);      // mobile drawer
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  // Siblings of the drawer that must stay interactive while it inerts the rest
  // of the shell: the click-to-close backdrop and the header "Open sidebar"
  // trigger. Passed to DashboardSidebar's useInertBackground exempt list.
  const backdropRef = useRef<HTMLDivElement>(null);
  const sidebarTriggerRef = useRef<HTMLButtonElement>(null);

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
  const [searchOpen, setSearchOpen] = useState(false);

  /* Command palette shortcut */
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
      if (e.key === "Escape") {
        setSearchOpen(false);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  const breadcrumb = getBreadcrumb(pathname);
  const toggleSidebarCollapse = () => {
    const next = !sidebarCollapsed;
    setSidebarCollapsed(next);
    try { localStorage.setItem('sidebar-collapsed', String(next)); }
    catch { /* storage denied - choice persists for the session only */ }
  };

  return (
    <MotionScope>
    <div data-dashboard-scope className="flex h-dvh overflow-hidden bg-(--bg-deep)">
      {/* Mobile overlay: purely presentational click-to-close affordance.
          The sidebar component installs its own Escape-to-close handler
          when the drawer is open; this backdrop is hidden from assistive
          tech and not focusable. */}
      {sidebarOpen && (
        <div
          ref={backdropRef}
          aria-hidden="true"
          className="fixed inset-0 z-40 cursor-pointer bg-background/80 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <DashboardSidebar
        sidebarOpen={sidebarOpen}
        collapsed={sidebarCollapsed}
        onClose={() => setSidebarOpen(false)}
        onToggleCollapse={toggleSidebarCollapse}
        exemptRefs={[backdropRef, sidebarTriggerRef]}
      />

      {/* Main */}
      <div
        className={`flex flex-1 flex-col overflow-hidden ${
          sidebarCollapsed ? "lg:ml-16" : "lg:ml-64"
        }`}
      >
        <DashboardHeader
          breadcrumb={breadcrumb}
          onOpenSidebar={() => setSidebarOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          openSidebarRef={sidebarTriggerRef}
        />

        {/* Page content: overlay transition clipped to content area (header + sidebar stay static) */}
        <main id="main-content" className="relative flex-1 overflow-y-auto p-6">
          <DashboardTransition>
            {children}
          </DashboardTransition>
        </main>
      </div>

      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
    </MotionScope>
  );
}
