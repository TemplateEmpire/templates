/**
 * Dashboard navigation configuration — single source of truth.
 *
 * To add or remove a page from the dashboard:
 *   1. Add or delete the page folder under src/app/dashboard/<page>/
 *   2. Update the corresponding entry in NAV_ITEMS below
 *   3. Mirror the change in src/components/dashboard/DashboardSidebar.tsx
 *      (kept inline there to keep the sidebar self-contained for tree-shaking)
 *   Done — sidebar, command palette, and breadcrumbs update automatically.
 */

import {
  LayoutDashboard,
  CalendarDays,
  BookOpen,
  ChefHat,
  Package,
  Users,
  BarChart3,
  Star,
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
  {
    label: "Overview",
    href: "/dashboard/",
    icon: LayoutDashboard,
    category: "Service",
    description: "Tonight's covers, revenue, and the timeline of reservations",
  },
  {
    label: "Reservations",
    href: "/dashboard/reservations/",
    icon: CalendarDays,
    category: "Service",
    description: "Floor plan with table state, walk-ins, and channel sources",
  },
  {
    label: "Menu",
    href: "/dashboard/menu/",
    icon: BookOpen,
    category: "Service",
    description: "Menu items, modifiers, allergens, and the 86'd toggle",
  },
  {
    label: "Orders",
    href: "/dashboard/orders/",
    icon: ChefHat,
    category: "Service",
    description: "Kitchen display: tickets by station with countdown cues",
  },
  {
    label: "Inventory",
    href: "/dashboard/inventory/",
    icon: Package,
    category: "Operations",
    description: "Stock items with par alerts, suppliers, and waste log",
  },
  {
    label: "Staff",
    href: "/dashboard/staff/",
    icon: Users,
    category: "Operations",
    description: "Weekly shift calendar with role-colour bands and labour cost",
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics/",
    icon: BarChart3,
    category: "Insights",
    description: "Cover throughput, revenue heatmap, and turn-time trends",
  },
  {
    label: "Reviews",
    href: "/dashboard/reviews/",
    icon: Star,
    category: "Insights",
    description: "Aggregated Google · TripAdvisor · Yelp with reply composer",
  },
  {
    label: "Settings",
    href: "/dashboard/settings/",
    icon: Settings,
    category: "Account",
    description: "Profile, billing, notifications, integrations, security",
  },
];

export const NAV_CATEGORIES = ["Service", "Operations", "Insights", "Account"] as const;

/** Derive breadcrumb label from href — no separate map to maintain. */
export function getBreadcrumb(pathname: string): string {
  const match = NAV_ITEMS.find(
    (item) =>
      item.href === pathname ||
      (item.href !== "/dashboard/" && pathname.startsWith(item.href)),
  );
  return match?.label ?? "Dashboard";
}
