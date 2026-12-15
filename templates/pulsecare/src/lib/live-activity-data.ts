/* DEMO_CONTENT
 * PulseCare LiveActivityRail event pool — clinical / patient ops
 * surface. Events cover the day-to-day rhythm of a healthcare workflow:
 * appointments booked, prescriptions filled, lab results posted,
 * abnormal vitals, referrals, vaccine reminders, supply alerts, etc.
 *
 * A serializable
 * `ActivityEvent[]` referencing icons by `iconName` so the pool can be
 * passed from a Server Component to the Client Component rail without
 * the React-element pitfall.
 *
 * Developers replace the entries here with their real clinic / EHR feed.
 * Keep 12+ entries so the rolling cursor cycles through a meaningful
 * window before repeating. */

import type { ActivityEvent } from "@/components/ui/live-activity-rail";

export const LIVE_ACTIVITY_EVENTS: ReadonlyArray<ActivityEvent> = [
  {
    id: "appt-booked",
    iconName: "user-plus",
    title: "Appointment booked",
    meta: "Dr Sharma · Tue 14:30",
    badge: "+1",
    badgeTone: "success",
  },
  {
    id: "prescription-filled",
    iconName: "check-circle",
    title: "Prescription filled",
    meta: "amoxicillin 500mg · 14d",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "lab-result",
    iconName: "check-circle",
    title: "Lab result available",
    meta: "CBC panel · normal",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "alert-vitals",
    iconName: "triangle-alert",
    title: "Abnormal vitals",
    meta: "BP 158/96 · room 4-B",
    badge: "alert",
    badgeTone: "error",
  },
  {
    id: "referral-sent",
    iconName: "arrow-up-right",
    title: "Referral sent",
    meta: "cardiology · routine",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "record-updated",
    iconName: "activity",
    title: "Record updated",
    meta: "patient #2940 · allergy",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "vaccine-due",
    iconName: "bell",
    title: "Vaccine due",
    meta: "patient #1894 · MMR",
    badge: "due",
    badgeTone: "warning",
  },
  {
    id: "discharge-complete",
    iconName: "check-circle",
    title: "Discharge complete",
    meta: "room 7-A · home care",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "claim-approved",
    iconName: "check-circle",
    title: "Claim approved",
    meta: "INS-4029 · $1,840",
    badge: "+$1,840",
    badgeTone: "success",
  },
  {
    id: "consent-signed",
    iconName: "check-circle",
    title: "Consent signed",
    meta: "patient #3119 · procedure",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "shift-handoff",
    iconName: "circle-dot",
    title: "Shift handoff",
    meta: "ICU · 12 patients",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "supply-low",
    iconName: "triangle-alert",
    title: "Supply low",
    meta: "saline 500ml · 8 left",
    badge: "low",
    badgeTone: "warning",
  },
];
