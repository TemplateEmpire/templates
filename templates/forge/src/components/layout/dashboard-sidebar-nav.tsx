"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Key,
  Webhook,
  TerminalSquare,
  Settings,
  BarChart2,
  ScrollText,
  CreditCard,
  Users,
  Shield,
  Play,
  Inbox,
} from "lucide-react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export const NAV_ITEMS = [
  { href: "/dashboard/", label: "Overview", icon: LayoutDashboard },
  { href: "/dashboard/empty/", label: "Projects", icon: Inbox },
  { href: "/dashboard/playground/", label: "Playground", icon: Play },
  { href: "/dashboard/analytics/", label: "Analytics", icon: BarChart2 },
  { href: "/dashboard/logs/", label: "Logs", icon: ScrollText },
  { href: "/dashboard/api-keys/", label: "API Keys", icon: Key },
  { href: "/dashboard/webhooks/", label: "Webhooks", icon: Webhook },
  { href: "/dashboard/cli-sdk/", label: "CLI & SDK", icon: TerminalSquare },
] as const;

export const SETTINGS_ITEMS = [
  { href: "/dashboard/team/", label: "Team", icon: Users },
  { href: "/dashboard/billing/", label: "Billing", icon: CreditCard },
  { href: "/dashboard/audit/", label: "Audit Log", icon: Shield },
  { href: "/dashboard/settings/", label: "Settings", icon: Settings },
] as const;

interface DashboardSidebarNavProps {
  collapsed?: boolean;
  mobile?: boolean;
  onNavigate?: () => void;
}

function isActivePath(pathname: string, href: string): boolean {
  return pathname === href || pathname === href.slice(0, -1);
}

export function DashboardSidebarNav({ collapsed = false, mobile = false, onNavigate }: Readonly<DashboardSidebarNavProps>) {
  const pathname = usePathname();
  const [hoveredHref, setHoveredHref] = useState<string | null>(null);
  const activeLayoutId = mobile ? "sidebar-active-mobile" : "sidebar-active";

  const renderLink = ({ href, label, icon: Icon }: (typeof NAV_ITEMS | typeof SETTINGS_ITEMS)[number]) => {
    const isActive = isActivePath(pathname, href);
    return (
      <Link
        key={href}
        href={href}
        title={!mobile && collapsed ? label : undefined}
        aria-label={!mobile && collapsed ? label : undefined}
        onClick={onNavigate}
        aria-current={isActive ? "page" : undefined}
        onMouseEnter={() => setHoveredHref(href)}
        onMouseLeave={() => setHoveredHref(null)}
        className={cn(
          "relative flex items-center rounded-md px-2 py-2 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
          mobile && "min-h-11 gap-2.5",
          !mobile && (collapsed ? "justify-center" : "gap-2.5"),
          isActive
            ? "text-[var(--brand-accent)] font-medium"
            : "text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]",
        )}
      >
        {hoveredHref === href && !isActive && !mobile && (
          <motion.span
            layoutId="sidebar-hover"
            className="absolute inset-0 rounded-md bg-[var(--hover-bg)]"
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
          />
        )}
        {isActive && (
          <motion.span
            layoutId={activeLayoutId}
            className="absolute inset-0 rounded-md bg-[var(--brand-accent-muted)]"
            transition={{ type: "spring", stiffness: 380, damping: 30 }}
          />
        )}
        <Icon aria-hidden="true" className="relative z-10 h-4 w-4 shrink-0" />
        {(mobile || !collapsed) && <span className="relative z-10">{label}</span>}
      </Link>
    );
  };

  return (
    <>
      {NAV_ITEMS.map(renderLink)}
      {!mobile && !collapsed && (
        <div className="px-2 pb-1 pt-3">
          <p className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">Settings</p>
        </div>
      )}
      {!mobile && collapsed && <div className="my-2 border-t border-[var(--border-primary)]" />}
      {mobile && (
        <div className="px-2 pb-1 pt-3">
          <p className="text-[10px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">Settings</p>
        </div>
      )}
      {SETTINGS_ITEMS.map(renderLink)}
    </>
  );
}

export function DashboardDocsLink({ collapsed = false, mobile = false, onNavigate }: Readonly<DashboardSidebarNavProps>) {
  return (
    <Link
      href="/docs/"
      title={!mobile && collapsed ? "Documentation" : undefined}
      aria-label={!mobile && collapsed ? "Documentation" : undefined}
      onClick={onNavigate}
      className={cn(
        "flex items-center rounded-md px-2 py-2 text-sm text-[var(--text-tertiary)] transition-colors hover:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]",
        mobile && "min-h-11 gap-2.5",
        !mobile && (collapsed ? "justify-center" : "gap-2.5"),
      )}
    >
      <TerminalSquare aria-hidden="true" className="h-4 w-4 shrink-0" />
      {(mobile || !collapsed) && "Documentation"}
    </Link>
  );
}
