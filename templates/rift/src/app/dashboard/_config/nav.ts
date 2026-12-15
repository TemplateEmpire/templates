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
  Trophy,
  Users,
  Gamepad2,
  Swords,
  Crown,
  BarChart3,
  Radio,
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
    category: "General",
    description: "Live tournaments, prize pool, and recent match results",
  },
  {
    label: "Tournaments",
    href: "/dashboard/tournaments/",
    icon: Trophy,
    category: "Compete",
    description: "Bracket trees, single/double elim, seed editor, live scoring",
  },
  {
    label: "Teams",
    href: "/dashboard/teams/",
    icon: Users,
    category: "Roster",
    description: "Team directory with logo, roster, win/loss record, ELO",
  },
  {
    label: "Players",
    href: "/dashboard/players/",
    icon: Gamepad2,
    category: "Roster",
    description: "Player profiles with rank tier, K/D, radar charts, match history",
  },
  {
    label: "Matches",
    href: "/dashboard/matches/",
    icon: Swords,
    category: "Compete",
    description: "Live, upcoming, and completed matches with replay links",
  },
  {
    label: "Leaderboard",
    href: "/dashboard/leaderboard/",
    icon: Crown,
    category: "Compete",
    description: "Global ranking with rank-delta indicators and tier podium",
  },
  {
    label: "Analytics",
    href: "/dashboard/analytics/",
    icon: BarChart3,
    category: "Insights",
    description: "Win-rate trends, pick/ban frequency, team performance radar",
  },
  {
    label: "Stream",
    href: "/dashboard/stream/",
    icon: Radio,
    category: "Insights",
    description: "Live stream embeds, upcoming schedule, VOD archive",
  },
  {
    label: "Settings",
    href: "/dashboard/settings/",
    icon: Settings,
    category: "General",
    description: "Profile, billing, notifications, integrations",
  },
];

export const NAV_CATEGORIES = ["General", "Compete", "Roster", "Insights"] as const;

/** Derive breadcrumb label from href — no separate map to maintain. */
export function getBreadcrumb(pathname: string): string {
  const match = NAV_ITEMS.find(
    (item) =>
      item.href === pathname ||
      (item.href !== "/dashboard/" && pathname.startsWith(item.href)),
  );
  return match?.label ?? "Dashboard";
}
