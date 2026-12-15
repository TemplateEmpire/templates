"use client";

import Link from "next/link";
import { Terminal, PanelLeftClose, PanelLeftOpen, X } from "lucide-react";
import { cn } from "@/lib/utils";
import { SITE_CONFIG } from "@/lib/site-config";
import { MobileDrawer } from "@/components/layout/mobile-drawer";
import { DashboardProjectSwitcher } from "@/components/layout/dashboard-project-switcher";
import { DashboardDocsLink, DashboardSidebarNav } from "@/components/layout/dashboard-sidebar-nav";

interface Props {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function DashboardSidebar({ collapsed, onToggle, mobileOpen = false, onMobileClose }: Readonly<Props>) {
  return (
    <>
      {/* Desktop sidebar */}
      <aside
        className={cn(
          "fixed left-0 top-[56px] hidden h-[calc(100vh-56px)] flex-col border-r border-[var(--border-primary)] bg-[var(--bg-surface)] transition-[width] duration-200 lg:flex",
          collapsed ? "w-16" : "w-60",
        )}
      >
        <div className="flex h-full flex-col py-3">
          {/* Collapse toggle + project selector row */}
          <div className={cn("mb-2 flex items-center gap-1 px-2", collapsed && "justify-center")}>
            {!collapsed && <DashboardProjectSwitcher />}

            <button
              type="button"
              onClick={onToggle}
              aria-expanded={!collapsed}
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              className="hidden md:flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[var(--text-tertiary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-secondary)]"
            >
              {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
            </button>
          </div>

          <nav className="flex-1 space-y-0.5 overflow-y-auto px-2">
            <DashboardSidebarNav collapsed={collapsed} />
          </nav>

          <div className="border-t border-[var(--border-primary)] px-2 pt-2">
            <DashboardDocsLink collapsed={collapsed} />
          </div>
        </div>
      </aside>

      <MobileDrawer open={mobileOpen} onClose={onMobileClose}>
        <div className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border-primary)] px-4">
          <Link href="/" className="flex items-center gap-2 text-[var(--text-primary)]">
            <Terminal aria-hidden="true" className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
            <span className="text-sm font-semibold tracking-tight">{SITE_CONFIG.name}</span>
          </Link>
          <button
            type="button"
            onClick={onMobileClose}
            aria-label="Close navigation"
            className="flex h-11 w-11 items-center justify-center rounded-md text-[var(--text-tertiary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-secondary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2 py-3">
          <DashboardSidebarNav mobile onNavigate={onMobileClose} />
        </nav>

        {/* Footer */}
        <div className="border-t border-[var(--border-primary)] px-2 pt-2 pb-3">
          <DashboardDocsLink mobile onNavigate={onMobileClose} />
        </div>
      </MobileDrawer>
    </>
  );
}
