/* DEMO_CONTENT
 * Rift — Gaming/Esports LiveActivityRail event pool.
 * Domain-tailored for tournament / esports dashboards: match results,
 * live tournament status, highlight clips, rank-ups, recruits, scrim
 * scheduling, patch notes, bans, MVP awards, casting streams, season
 * lifecycle and queue health.
 *
 * The component (`src/components/ui/live-activity-rail.tsx`) accepts any
 * `ActivityEvent[]` so swapping this file is the only kit-specific step
 * needed to re-skin the rail.
 *
 * Icons are referenced by string identifier (`iconName`) — see the
 * `ICON_MAP` export in the component for the available keys. Keeping
 * events serializable lets a Server Component fetch / shape the pool
 * and hand it straight to the Client Component rail.
 *
 * Keep at least 12+ entries so the rail's rolling cursor cycles through
 * a meaningful window before repeating. */

import type { ActivityEvent } from "@/components/ui/live-activity-rail";

export const LIVE_ACTIVITY_EVENTS: ReadonlyArray<ActivityEvent> = [
  {
    id: "match-won",
    iconName: "check-circle",
    title: "Match won",
    meta: "team-acme · 16-8",
    badge: "+25 rank",
    badgeTone: "success",
  },
  {
    id: "tournament-live",
    iconName: "zap",
    title: "Tournament live",
    meta: "Spring '26 · 64 teams",
    badge: "live",
    badgeTone: "info",
  },
  {
    id: "highlight-clip",
    iconName: "arrow-up-right",
    title: "Highlight clip",
    meta: "Wren O. · triple-kill",
    badge: "hot",
    badgeTone: "success",
  },
  {
    id: "ranking-up",
    iconName: "arrow-up-right",
    title: "Ranked up",
    meta: "Diamond → Master",
    badge: "up",
    badgeTone: "success",
  },
  {
    id: "team-recruited",
    iconName: "user-plus",
    title: "Player recruited",
    meta: "kira@example.com · IGL",
    badge: "+1",
    badgeTone: "success",
  },
  {
    id: "scrim-scheduled",
    iconName: "circle-dot",
    title: "Scrim scheduled",
    meta: "vs Aurora · Sat 20:00",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "patch-released",
    iconName: "zap",
    title: "Patch released",
    meta: "v1.2.0 · meta shift",
    badge: "live",
    badgeTone: "info",
  },
  {
    id: "ban-issued",
    iconName: "triangle-alert",
    title: "Ban issued",
    meta: "rule violation · 7-day",
    badge: "ban",
    badgeTone: "error",
  },
  {
    id: "mvp-awarded",
    iconName: "check-circle",
    title: "MVP awarded",
    meta: "Helena R. · finals",
    badge: "MVP",
    badgeTone: "success",
  },
  {
    id: "stream-started",
    iconName: "activity",
    title: "Stream started",
    meta: "casting · 4.2k viewers",
    badge: "live",
    badgeTone: "info",
  },
  {
    id: "season-ended",
    iconName: "check-circle",
    title: "Season ended",
    meta: "rewards distributed",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "queue-paused",
    iconName: "bell",
    title: "Queue paused",
    meta: "matchmaking · server maint",
    badge: "hold",
    badgeTone: "warning",
  },
];
