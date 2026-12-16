/* DEMO_CONTENT
 * Orbit: LiveActivityRail event pool.
 *
 * Domain-appropriate signals for an agile / sprints project management
 * platform — task completions, sprint starts, milestones, blockers, PR
 * links, velocity changes, retrospectives, team additions. Replaces
 * the generic pool with project-management-specific events
 * so the rail tells the right story on the team workspace dashboard.
 *
 * Icons are referenced by string identifier (`iconName`) — see the
 * `ICON_MAP` export in the component for the 8 available keys. Keeping
 * events serializable lets a Server Component fetch / shape the pool
 * and hand it straight to the Client Component rail.
 *
 * Keep at least 12+ entries so the rail's rolling cursor cycles through
 * a meaningful window before repeating. */

import type { ActivityEvent } from "@/components/ui/live-activity-rail";

export const LIVE_ACTIVITY_EVENTS: ReadonlyArray<ActivityEvent> = [
  {
    id: "task-completed",
    iconName: "check-circle",
    title: "Task completed",
    meta: "API integration · Helena R.",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "sprint-started",
    iconName: "zap",
    title: "Sprint started",
    meta: "Sprint 24 · 32 tickets",
    badge: "live",
    badgeTone: "info",
  },
  {
    id: "milestone-hit",
    iconName: "check-circle",
    title: "Milestone hit",
    meta: "Beta release · on time",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "blocker-raised",
    iconName: "triangle-alert",
    title: "Blocker raised",
    meta: "OAuth flow · external dep",
    badge: "block",
    badgeTone: "error",
  },
  {
    id: "pr-linked",
    iconName: "arrow-up-right",
    title: "PR linked",
    meta: "PROJ-1042 → #234",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "estimate-updated",
    iconName: "activity",
    title: "Estimate updated",
    meta: "ticket #2940 · 3d → 5d",
    badge: "up",
    badgeTone: "warning",
  },
  {
    id: "standup-summary",
    iconName: "circle-dot",
    title: "Standup summary",
    meta: "team-platform · 8 of 8",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "retrospective",
    iconName: "activity",
    title: "Retrospective scheduled",
    meta: "Fri 15:00 · sprint 23",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "velocity-up",
    iconName: "arrow-up-right",
    title: "Velocity up",
    meta: "team-velocity · 42 (+6)",
    badge: "+6",
    badgeTone: "success",
  },
  {
    id: "task-overdue",
    iconName: "bell",
    title: "Task overdue",
    meta: "PROJ-2914 · 2 days late",
    badge: "late",
    badgeTone: "warning",
  },
  {
    id: "ticket-triaged",
    iconName: "circle-dot",
    title: "Ticket triaged",
    meta: "bug · P1 → P2",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "member-added",
    iconName: "user-plus",
    title: "Member added",
    meta: "kira@example.com · team",
    badge: "+1",
    badgeTone: "success",
  },
];
