/**
 * Dashboard navigation configuration: single source of truth.
 *
 * To remove a page from the dashboard:
 *   1. Delete the page folder under src/app/dashboard/<page>/
 *   2. Remove the corresponding entry from NAV_ITEMS below.
 *   Done: sidebar, command palette, and breadcrumbs update automatically.
 */

import {
  MessageCircle,
  MessageSquare,
  FileText,
  GitCompare,
  Blocks,
  BarChart3,
  TerminalSquare,
  Key,
  Users,
  Settings,
  Mic,
} from "lucide-react";

export type NavItem = {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  /** Command palette grouping */
  category: "AI Tools" | "Data & Knowledge" | "Account";
  /** Command palette description */
  description: string;
};

export const NAV_ITEMS: NavItem[] = [
  // ── AI Tools ───────────────────────────────────────────────────
  {
    label: "Chat",
    href: "/dashboard/",
    icon: MessageCircle,
    category: "AI Tools",
    description: "Start or continue a conversation",
  },
  {
    label: "Brand Voice",
    href: "/dashboard/brand-voice/",
    icon: Mic,
    category: "AI Tools",
    description: "Train and apply on-brand voice profiles",
  },
  {
    label: "Prompt Builder",
    href: "/dashboard/prompt-builder/",
    icon: MessageSquare,
    category: "AI Tools",
    description: "Create and manage reusable prompts",
  },
  {
    label: "Model Comparison",
    href: "/dashboard/model-comparison/",
    icon: GitCompare,
    category: "AI Tools",
    description: "Compare outputs side by side",
  },
  {
    label: "API Playground",
    href: "/dashboard/playground/",
    icon: TerminalSquare,
    category: "AI Tools",
    description: "Test API calls interactively",
  },
  // ── Data & Knowledge ───────────────────────────────────────────
  {
    label: "RAG Manager",
    href: "/dashboard/rag-manager/",
    icon: FileText,
    category: "Data & Knowledge",
    description: "Upload and manage knowledge documents",
  },
  {
    label: "Agents & Tools",
    href: "/dashboard/agents/",
    icon: Blocks,
    category: "Data & Knowledge",
    description: "Configure AI agents and tool integrations",
  },
  // ── Account ────────────────────────────────────────────────────
  {
    label: "Usage & Billing",
    href: "/dashboard/usage/",
    icon: BarChart3,
    category: "Account",
    description: "Monitor usage and manage your plan",
  },
  {
    label: "API Keys",
    href: "/dashboard/api-keys/",
    icon: Key,
    category: "Account",
    description: "Manage your API keys and tokens",
  },
  {
    label: "Team",
    href: "/dashboard/team/",
    icon: Users,
    category: "Account",
    description: "Invite and manage team members",
  },
  {
    label: "Settings",
    href: "/dashboard/settings/",
    icon: Settings,
    category: "Account",
    description: "Profile, billing, notifications, integrations",
  },
];

export const NAV_CATEGORIES = ["AI Tools", "Data & Knowledge", "Account"] as const;

/** Derive breadcrumb label from href, with no separate map to maintain. */
export function getBreadcrumb(pathname: string): string {
  const match = NAV_ITEMS.find(
    (item) =>
      item.href === pathname ||
      (item.href !== "/dashboard/" && pathname.startsWith(item.href)),
  );
  return match?.label ?? "Chat";
}
