/**
 * Dashboard navigation configuration — single source of truth.
 *
 * To remove a page from the dashboard:
 *   1. Delete the page folder under src/app/dashboard/<page>/
 *   2. Remove the corresponding entry from NAV_ITEMS below.
 *   Done — sidebar, command palette, and breadcrumbs update automatically.
 */

import {
  LayoutDashboard,
  Home,
  CalendarRange,
  Users,
  Wifi,
  BarChart3,
  Sparkles,
  MessageSquare,
  Settings,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  /** Sidebar grouping */
  category: string;
  /** Description for context */
  description: string;
};

export const NAV_ITEMS: NavItem[] = [
  // ── Operations ────────────────────────────────────────────────
  {
    label: "Overview",
    href: "/dashboard/",
    icon: LayoutDashboard,
    category: "Operations",
    description: "Tonight's occupancy, today's check-ins, MTD revenue",
  },
  {
    label: "Properties",
    href: "/dashboard/properties/",
    icon: Home,
    category: "Operations",
    description: "Property portfolio with occupancy and rate at a glance",
  },
  {
    label: "Reservations",
    href: "/dashboard/reservations/",
    icon: CalendarRange,
    category: "Operations",
    description: "Gantt timeline of confirmed bookings across the portfolio",
  },
  {
    label: "Guests",
    href: "/dashboard/guests/",
    icon: Users,
    category: "Operations",
    description: "Guest directory with stay history and ratings",
  },

  // ── Distribution ──────────────────────────────────────────────
  {
    label: "Channels",
    href: "/dashboard/channels/",
    icon: Wifi,
    category: "Distribution",
    description: "Channel sync status, parity warnings, commission tracking",
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics/",
    icon: BarChart3,
    category: "Distribution",
    description: "RevPAR, ADR, occupancy, and booking-source breakdowns",
  },

  // ── Service ───────────────────────────────────────────────────
  {
    label: "Housekeeping",
    href: "/dashboard/housekeeping/",
    icon: Sparkles,
    category: "Service",
    description: "Room status board with assignees and bulk reassign",
  },
  {
    label: "Messages",
    href: "/dashboard/messages/",
    icon: MessageSquare,
    category: "Service",
    description: "Unified guest inbox across every channel",
  },

  // ── Settings ──────────────────────────────────────────────────
  {
    label: "Settings",
    href: "/dashboard/settings/",
    icon: Settings,
    category: "Settings",
    description: "Profile, billing, notifications, integrations",
  },
];

export const NAV_CATEGORIES = ["Operations", "Distribution", "Service", "Settings"] as const;

/** Derive breadcrumb label from href — no separate map to maintain. */
export function getBreadcrumb(pathname: string): string {
  const match = NAV_ITEMS.find(
    (item) =>
      item.href === pathname ||
      (item.href !== "/dashboard/" && pathname.startsWith(item.href)),
  );
  return match?.label ?? "Dashboard";
}
