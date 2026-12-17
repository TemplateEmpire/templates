/*
 * DEMO_CONTENT
 * Crewholt LiveActivityRail event pool — HR / PeopleOps surface. Events cover
 * the rhythm of a people team: new hires, offer acceptances, leave approvals,
 * review completions, onboarding steps, birthdays, referral bonuses, attendance
 * flags, training due, promotions, exit interviews, engagement pulses.
 *
 * `ActivityEvent[]` referencing icons by `iconName` so the pool can be passed
 * from a Server Component to the Client Component rail without the React-element
 * pitfall.
 *
 * Developers replace the entries here with their real HRIS feed (Workday,
 * BambooHR, Rippling, Personio, etc.). Keep 12+ entries so the rolling cursor
 * cycles through a meaningful window before repeating.
 */

import type { ActivityEvent } from "@/components/ui/live-activity-rail";

export const LIVE_ACTIVITY_EVENTS: ReadonlyArray<ActivityEvent> = [
  {
    id: "new-hire",
    iconName: "user-plus",
    title: "New hire",
    meta: "Helena Reyes · Engineering",
    badge: "+1",
    badgeTone: "success",
  },
  {
    id: "offer-accepted",
    iconName: "check-circle",
    title: "Offer accepted",
    meta: "Wren O. · Senior PM",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "leave-approved",
    iconName: "arrow-up-right",
    title: "Leave approved",
    meta: "P. Sharma · 3 days",
    badge: "ok",
    badgeTone: "info",
  },
  {
    id: "review-completed",
    iconName: "check-circle",
    title: "Review completed",
    meta: "Q1 · 31 of 50",
    badge: "+1",
    badgeTone: "info",
  },
  {
    id: "onboarding-step",
    iconName: "activity",
    title: "Onboarding step",
    meta: "Kira N. · IT setup",
    badge: "3 of 8",
    badgeTone: "neutral",
  },
  {
    id: "birthday-today",
    iconName: "circle-dot",
    title: "Birthday today",
    meta: "Jordan O.",
    badge: "Today",
    badgeTone: "neutral",
  },
  {
    id: "referral-bonus",
    iconName: "arrow-up-right",
    title: "Referral bonus",
    meta: "Niamh C. · $2,500",
    badge: "+$2.5k",
    badgeTone: "success",
  },
  {
    id: "attendance-flag",
    iconName: "triangle-alert",
    title: "Attendance flag",
    meta: "team-east · 3 absences",
    badge: "flag",
    badgeTone: "warning",
  },
  {
    id: "training-due",
    iconName: "bell",
    title: "Training due",
    meta: "safety · 14 staff",
    badge: "due",
    badgeTone: "warning",
  },
  {
    id: "promotion",
    iconName: "arrow-up-right",
    title: "Promotion",
    meta: "Asha P. · Sr → Lead",
    badge: "up",
    badgeTone: "success",
  },
  {
    id: "exit-interview",
    iconName: "circle-dot",
    title: "Exit interview",
    meta: "scheduled · Fri 10:00",
    badge: "Booked",
    badgeTone: "info",
  },
  {
    id: "engagement-pulse",
    iconName: "zap",
    title: "Engagement pulse",
    meta: "Q1 · 84/100 (+4)",
    badge: "+4",
    badgeTone: "success",
  },
];
