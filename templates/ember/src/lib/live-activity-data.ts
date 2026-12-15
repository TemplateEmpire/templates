/* DEMO_CONTENT
 * Ember LiveActivityRail event pool — marketing automation /
 * campaign-ops surface. Events cover the day-to-day pulse of a growth
 * team: campaigns going live, leads captured, A/B test winners,
 * segment sizing, bounce-rate spikes, conversion hits, attribution
 * updates, paused ads, workflow triggers, lead-score bumps, form
 * submissions.
 *
 * A serializable
 * `ActivityEvent[]` referencing icons by `iconName` so the pool can be
 * passed from a Server Component to the Client Component rail without
 * the React-element pitfall.
 *
 * Developers replace the entries here with their real marketing-ops feed
 * (HubSpot, Marketo, Customer.io, GA4, etc.). Keep 12+ entries so the
 * rolling cursor cycles through a meaningful window before repeating. */

import type { ActivityEvent } from "@/components/ui/live-activity-rail";

export const LIVE_ACTIVITY_EVENTS: ReadonlyArray<ActivityEvent> = [
  {
    id: "campaign-live",
    iconName: "zap",
    title: "Campaign live",
    meta: "Spring 2026 · email + paid",
    badge: "live",
    badgeTone: "success",
  },
  {
    id: "lead-captured",
    iconName: "user-plus",
    title: "Lead captured",
    meta: "alex@example.com · pricing",
    badge: "+1",
    badgeTone: "success",
  },
  {
    id: "abtest-winner",
    iconName: "check-circle",
    title: "A/B test winner",
    meta: "headline-v2 · +18% CTR",
    badge: "+18%",
    badgeTone: "success",
  },
  {
    id: "segment-sized",
    iconName: "circle-dot",
    title: "Segment sized",
    meta: "high-intent · 2,140 users",
    badge: "+24",
    badgeTone: "info",
  },
  {
    id: "bounce-spike",
    iconName: "triangle-alert",
    title: "Bounce rate spike",
    meta: "/pricing · 64%",
    badge: "spike",
    badgeTone: "warning",
  },
  {
    id: "conversion-hit",
    iconName: "check-circle",
    title: "Conversion goal hit",
    meta: "demo signup · 50/day",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "email-sent",
    iconName: "activity",
    title: "Email sent",
    meta: "newsletter · 28,400 recipients",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "attribution-updated",
    iconName: "arrow-up-right",
    title: "Attribution updated",
    meta: "Q1 · last-touch model",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "ad-paused",
    iconName: "bell",
    title: "Ad paused",
    meta: "google · CPA above $80",
    badge: "hold",
    badgeTone: "warning",
  },
  {
    id: "workflow-triggered",
    iconName: "zap",
    title: "Workflow triggered",
    meta: "welcome-series · 142",
    badge: "+142",
    badgeTone: "success",
  },
  {
    id: "score-bumped",
    iconName: "arrow-up-right",
    title: "Lead score bumped",
    meta: "kira@example.com · 78 → 92",
    badge: "up",
    badgeTone: "success",
  },
  {
    id: "form-submission",
    iconName: "user-plus",
    title: "Form submission",
    meta: "request-demo · enterprise",
    badge: "+1",
    badgeTone: "success",
  },
];
