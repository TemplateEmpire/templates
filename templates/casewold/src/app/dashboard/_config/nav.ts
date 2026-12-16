/**
 * Dashboard navigation configuration — single source of truth.
 *
 * To remove a page from the dashboard:
 *   1. Delete the page folder under src/app/dashboard/<page>/
 *   2. Remove the corresponding entry from NAV_ITEMS below.
 *   Done — sidebar and breadcrumbs update automatically.
 */

import {
  LayoutDashboard,
  Briefcase,
  ShieldCheck,
  Timer,
  Receipt,
  FolderOpen,
  Users,
  CalendarDays,
  BarChart3,
  Settings,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  category: string;
  description: string;
};

export const NAV_ITEMS: NavItem[] = [
  {
    label: "Overview",
    href: "/dashboard/",
    icon: LayoutDashboard,
    category: "General",
    description: "KPIs, upcoming deadlines, and recent activity",
  },
  {
    label: "Matters",
    href: "/dashboard/matters/",
    icon: Briefcase,
    category: "Practice",
    description: "Matter Kanban with deadline countdown badges",
  },
  {
    label: "Conflicts",
    href: "/dashboard/conflicts/",
    icon: ShieldCheck,
    category: "Practice",
    description: "Conflict-of-interest check before every matter intake",
  },
  {
    label: "Time",
    href: "/dashboard/time/",
    icon: Timer,
    category: "Practice",
    description: "Running timer, daily log, and weekly hours",
  },
  {
    label: "Billing",
    href: "/dashboard/billing/",
    icon: Receipt,
    category: "Practice",
    description: "Invoices, revenue trends, and outstanding amounts",
  },
  {
    label: "Documents",
    href: "/dashboard/documents/",
    icon: FolderOpen,
    category: "Practice",
    description: "Document vault with version history and matter filters",
  },
  {
    label: "Contacts",
    href: "/dashboard/contacts/",
    icon: Users,
    category: "Practice",
    description: "Client directory with matter count and relationship notes",
  },
  {
    label: "Calendar",
    href: "/dashboard/calendar/",
    icon: CalendarDays,
    category: "Practice",
    description: "Deadlines, hearings, and court dates by matter type",
  },
  {
    label: "Reports",
    href: "/dashboard/reports/",
    icon: BarChart3,
    category: "Analytics",
    description: "Revenue, utilisation, and matter profitability",
  },
  {
    label: "Settings",
    href: "/dashboard/settings/",
    icon: Settings,
    category: "General",
    description: "Profile, billing, notifications, security",
  },
];

export const NAV_CATEGORIES = ["General", "Practice", "Analytics"] as const;

/** Derive breadcrumb label from href — no separate map to maintain. */
export function getBreadcrumb(pathname: string): string {
  const match = NAV_ITEMS.find(
    (item) =>
      item.href === pathname ||
      (item.href !== "/dashboard/" && pathname.startsWith(item.href)),
  );
  return match?.label ?? "Dashboard";
}
