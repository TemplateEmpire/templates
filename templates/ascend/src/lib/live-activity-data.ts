/*
 * DEMO_CONTENT
 * Ascend — LiveActivityRail event pool.
 *
 * Domain-appropriate signals for an online learning platform — course
 * completions, quiz passes, new enrolments, cohort launches, streaks, live
 * sessions, tuition received.
 *
 * Icons are referenced by string identifier (`iconName`) — see the `ICON_MAP`
 * export in the component for the 8 available keys. Keeping events serializable
 * lets a Server Component fetch / shape the pool and hand it straight to the
 * Client Component rail.
 *
 * Keep at least 12+ entries so the rail's rolling cursor cycles through a
 * meaningful window before repeating.
 */

import type { ActivityEvent } from "@/components/ui/live-activity-rail";

export const LIVE_ACTIVITY_EVENTS: ReadonlyArray<ActivityEvent> = [
  {
    id: "course-completed",
    iconName: "check-circle",
    title: "Course completed",
    meta: "Helena R. · React Advanced",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "quiz-passed",
    iconName: "check-circle",
    title: "Quiz passed",
    meta: "JavaScript Module 4",
    badge: "82%",
    badgeTone: "info",
  },
  {
    id: "enrolment-new",
    iconName: "user-plus",
    title: "New enrolment",
    meta: "Data Science Bootcamp · 14",
    badge: "+14",
    badgeTone: "success",
  },
  {
    id: "assignment-graded",
    iconName: "check-circle",
    title: "Assignment graded",
    meta: "essay #2 · 91/100",
    badge: "91%",
    badgeTone: "success",
  },
  {
    id: "certificate-issued",
    iconName: "arrow-up-right",
    title: "Certificate issued",
    meta: "L. Marchand · Python",
    badge: "-",
    badgeTone: "success",
  },
  {
    id: "cohort-launched",
    iconName: "zap",
    title: "Cohort launched",
    meta: "Spring '26 · 48 students",
    badge: "+48",
    badgeTone: "info",
  },
  {
    id: "discussion-trending",
    iconName: "arrow-up-right",
    title: "Discussion trending",
    meta: "thread #1042 · 24 replies",
    badge: "+24",
    badgeTone: "info",
  },
  {
    id: "streak-maintained",
    iconName: "circle-dot",
    title: "30-day streak",
    meta: "Wren O. · daily learner",
    badge: "30d",
    badgeTone: "success",
  },
  {
    id: "live-session",
    iconName: "zap",
    title: "Live session started",
    meta: "Q&A · Prof Sharma",
    badge: "live",
    badgeTone: "info",
  },
  {
    id: "progress-stall",
    iconName: "triangle-alert",
    title: "Progress stalled",
    meta: "12 learners · 14d inactive",
    badge: "stall",
    badgeTone: "warning",
  },
  {
    id: "feedback-five-star",
    iconName: "check-circle",
    title: "5★ instructor",
    meta: "Asha P. · Calculus",
    badge: "★★★★★",
    badgeTone: "success",
  },
  {
    id: "payment-received",
    iconName: "arrow-up-right",
    title: "Tuition received",
    meta: "spring cohort · +$2,400",
    badge: "+$2.4k",
    badgeTone: "success",
  },
];
