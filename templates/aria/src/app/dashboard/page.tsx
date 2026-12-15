/* DEMO_CONTENT */
/*
 * Dashboard surface renders demo seed data imported through dashboard hooks and
 * `*-data.ts` files. Developers must replace fake conversations, usernames,
 * metrics, plan limits, and AI response scripts before publishing.
 * See DEMO_CONTENT.md for the full list.
 */

"use client";

import { DashboardEmptyState } from "@/components/dashboard/DashboardChatContent";
import { DashboardChatShell } from "@/components/dashboard/DashboardChatShell";
import { useDashboardChatController } from "@/app/dashboard/hooks/use-dashboard-chat-controller";

const AI_DISCLOSURE = "AI-generated responses may be inaccurate; review outputs before relying on them.";

export default function DashboardPage() {
  const { activeConv, startNewChat, shellProps } = useDashboardChatController();

  if (!activeConv || !shellProps) {
    return <DashboardEmptyState onNew={startNewChat} />;
  }

  return <DashboardChatShell {...shellProps} aiDisclosure={AI_DISCLOSURE} />;
}
