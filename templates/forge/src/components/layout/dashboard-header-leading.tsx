"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Terminal, Menu, ChevronRight } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { BREADCRUMB_MAP } from "@/components/layout/dashboard-header-data";

export function DashboardHeaderLeading({
  collapsed,
  mobileNavOpen,
  onMobileToggle,
}: Readonly<{
  collapsed: boolean;
  mobileNavOpen: boolean;
  onMobileToggle?: () => void;
}>) {
  const pathname = usePathname();
  const breadcrumb = BREADCRUMB_MAP.find((b) => pathname.startsWith(b.href))?.label ?? "Overview";

  return (
    <>
      <div
        className={`flex h-full shrink-0 items-center border-r border-[var(--border-primary)] px-4 transition-[width] duration-200 ${collapsed ? "w-16 justify-center" : "w-14 md:w-60"}`}
      >
        <Link href="/" aria-label={`${SITE_CONFIG.name} home`} className="flex items-center gap-2 text-[var(--text-primary)]">
          <Terminal className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
          {!collapsed && <span className="hidden text-sm font-semibold tracking-tight md:inline">{SITE_CONFIG.name}</span>}
        </Link>
      </div>

      <div className="flex flex-1 items-center px-4">
        <button
          type="button"
          aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileNavOpen}
          onClick={onMobileToggle}
          className="mr-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-md text-[var(--text-tertiary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-secondary)] lg:hidden"
        >
          <Menu className="h-4 w-4" />
        </button>
        <nav className="hidden items-center gap-1.5 text-sm lg:flex" aria-label="Breadcrumb">
          <span className="text-[var(--text-tertiary)]">{SITE_CONFIG.name}</span>
          {breadcrumb !== "Overview" && (
            <>
              <ChevronRight className="h-3 w-3 text-[var(--text-tertiary)]" />
              <span className="font-medium text-[var(--text-primary)]">{breadcrumb}</span>
            </>
          )}
        </nav>
        <div className="flex-1" />
        <button
          type="button"
          onClick={() => globalThis.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true }))}
          className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md border border-[var(--border-primary)] bg-[var(--bg-elevated)] px-3 text-xs text-[var(--text-tertiary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)] sm:min-w-0 sm:justify-start sm:px-3"
        >
          <span className="hidden sm:inline">Search...</span>
          <span className="sr-only sm:hidden">Search</span>
          <kbd aria-hidden="true" className="font-mono text-[10px]">Cmd K</kbd>
        </button>
      </div>
    </>
  );
}
