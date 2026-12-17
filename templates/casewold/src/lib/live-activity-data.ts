/*
 * DEMO_CONTENT
 * Casewold — LiveActivityRail event pool. Domain-tailored events for a law-firm
 * matter-management dashboard: time entries, invoice collections, matter intake,
 * filings, deadline alerts, conflict checks and retainer top-ups.
 *
 * Icons are referenced by string identifier (`iconName`) — see the `ICON_MAP`
 * export in the component for the available keys. Keeping events serializable
 * lets a Server Component fetch / shape the pool and hand it straight to the
 * Client Component rail.
 *
 * Keep at least 12+ entries so the rail's rolling cursor cycles through a
 * meaningful window before repeating.
 */

import type { ActivityEvent } from "@/components/ui/live-activity-rail";

export const LIVE_ACTIVITY_EVENTS: ReadonlyArray<ActivityEvent> = [
  {
    id: "time-logged",
    iconName: "activity",
    title: "Time logged",
    meta: "J. Okafor · 2.5h · M-2419",
    badge: "+2.5h",
    badgeTone: "info",
  },
  {
    id: "invoice-paid",
    iconName: "check-circle",
    title: "Invoice paid",
    meta: "Nguyen IP · £4,850",
    badge: "+£4.85k",
    badgeTone: "success",
  },
  {
    id: "matter-opened",
    iconName: "user-plus",
    title: "Matter opened",
    meta: "Harrison v. Meridian Corp",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "doc-filed",
    iconName: "check-circle",
    title: "Document filed",
    meta: "NDA_v3.pdf · executed",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "deadline-near",
    iconName: "triangle-alert",
    title: "Deadline approaching",
    meta: "trial prep · 3 days",
    badge: "near",
    badgeTone: "warning",
  },
  {
    id: "client-intake",
    iconName: "user-plus",
    title: "Client intake",
    meta: "Estate of R. Holloway",
    badge: "+1",
    badgeTone: "success",
  },
  {
    id: "court-filing",
    iconName: "check-circle",
    title: "Court filing complete",
    meta: "case #2026-CV-491",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "conflict-cleared",
    iconName: "check-circle",
    title: "Conflict check cleared",
    meta: "new matter · OK",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "retainer-replenished",
    iconName: "arrow-up-right",
    title: "Retainer replenished",
    meta: "Whitmore & Co · £15k",
    badge: "+£15k",
    badgeTone: "success",
  },
  {
    id: "review-requested",
    iconName: "circle-dot",
    title: "Review requested",
    meta: "drafting partner · NDA",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "billable-target",
    iconName: "arrow-up-right",
    title: "Billable target met",
    meta: "P. Sharma · 1,800h",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "deadline-missed",
    iconName: "bell",
    title: "Deadline missed",
    meta: "discovery · 1 day late",
    badge: "miss",
    badgeTone: "error",
  },
];
