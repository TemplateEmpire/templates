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
  Calendar,
  Users,
  BookOpen,
  Wrench,
  CreditCard,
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
    label: "Dashboard",
    href: "/dashboard/",
    icon: LayoutDashboard,
    category: "General",
    description: "Today's bookings, revenue, and activity overview",
  },
  {
    label: "Calendar",
    href: "/dashboard/calendar/",
    icon: Calendar,
    category: "Bookings",
    description: "Day and week view of all appointments",
  },
  {
    label: "Bookings",
    href: "/dashboard/bookings/",
    icon: BookOpen,
    category: "Bookings",
    description: "Upcoming, past, and cancelled appointments",
  },
  {
    label: "Clients",
    href: "/dashboard/clients/",
    icon: Users,
    category: "Clients",
    description: "Client profiles, visit history, and loyalty tiers",
  },
  {
    label: "Services",
    href: "/dashboard/services/",
    icon: Wrench,
    category: "Business",
    description: "Service catalogue, packages, and pricing",
  },
  {
    label: "Payments",
    href: "/dashboard/payments/",
    icon: CreditCard,
    category: "Business",
    description: "Revenue, transactions, and outstanding balances",
  },
  {
    label: "Reviews",
    href: "/dashboard/reviews/",
    icon: Star,
    category: "Business",
    description: "Aggregated Google and Facebook reviews",
  },
  {
    label: "Settings",
    href: "/dashboard/settings/",
    icon: Settings,
    category: "General",
    description: "Business profile, opening hours, staff, and integrations",
  },
];

export const NAV_CATEGORIES = ["General", "Bookings", "Clients", "Business"] as const;

/** Derive breadcrumb label from href — no separate map to maintain. */
export function getBreadcrumb(pathname: string): string {
  const match = NAV_ITEMS.find(
    (item) =>
      item.href === pathname ||
      (item.href !== "/dashboard/" && pathname.startsWith(item.href)),
  );
  return match?.label ?? "Dashboard";
}
