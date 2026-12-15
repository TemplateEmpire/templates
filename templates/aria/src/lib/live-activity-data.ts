/* DEMO_CONTENT
 * Aria LiveActivityRail event pool.
 *
 * Domain-tailored for an AI SaaS chat assistant: workspace activity,
 * model switches, prompt ratings, token-quota alerts, document indexing,
 * teammate invites, agent runs, credit top-ups. Swap in real
 * workspace data before publishing.
 *
 * Icons are referenced by string identifier (`iconName`). See the
 * `ICON_MAP` export in `src/components/ui/live-activity-rail.tsx` for
 * the available keys. Keeping events serializable lets a Server
 * Component fetch / shape the pool and hand it straight to the Client
 * Component rail.
 *
 * Keep at least 12+ entries so the rail's rolling cursor cycles through
 * a meaningful window before repeating. */

import type { ActivityEvent } from "@/components/ui/live-activity-rail";

export const LIVE_ACTIVITY_EVENTS: ReadonlyArray<ActivityEvent> = [
  {
    id: "chat-started",
    iconName: "user-plus",
    title: "New chat started",
    meta: "Acme team workspace",
    badge: "+12 turns",
    badgeTone: "success",
  },
  {
    id: "prompt-rated",
    iconName: "check-circle",
    title: "Prompt rated 5★",
    meta: "Helena · Q3 brief",
    badge: "★★★★★",
    badgeTone: "success",
  },
  {
    id: "model-switch",
    iconName: "arrow-up-right",
    title: "Model switched",
    meta: "Provider A → Provider B",
    badge: "swap",
    badgeTone: "neutral",
  },
  {
    id: "usage-alert",
    iconName: "triangle-alert",
    title: "Approaching token cap",
    meta: "team-acme · 92%",
    badge: "warn",
    badgeTone: "warning",
  },
  {
    id: "api-error",
    iconName: "bell",
    title: "API timeout",
    meta: "Provider B · 504",
    badge: "retry",
    badgeTone: "error",
  },
  {
    id: "prompt-saved",
    iconName: "check-circle",
    title: "Prompt saved",
    meta: "marketing brief v2",
    badge: "saved",
    badgeTone: "neutral",
  },
  {
    id: "doc-indexed",
    iconName: "circle-dot",
    title: "Document indexed",
    meta: "Q3-roadmap.pdf · 14 pages",
    badge: "+1",
    badgeTone: "info",
  },
  {
    id: "chat-shared",
    iconName: "arrow-up-right",
    title: "Chat shared",
    meta: "team thread · 3 users",
    badge: "live",
    badgeTone: "success",
  },
  {
    id: "agent-run",
    iconName: "zap",
    title: "Agent completed",
    meta: "research-bot · 8 steps",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "credit-topup",
    iconName: "arrow-up-right",
    title: "Credits topped up",
    meta: "Acme Inc · +500K",
    badge: "+$49",
    badgeTone: "success",
  },
  {
    id: "team-invite",
    iconName: "user-plus",
    title: "Teammate invited",
    meta: "kira@example.com",
    badge: "sent",
    badgeTone: "neutral",
  },
  {
    id: "chat-archived",
    iconName: "activity",
    title: "Chat archived",
    meta: "Old marketing thread",
    badge: "done",
    badgeTone: "neutral",
  },
];
