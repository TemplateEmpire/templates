/*
 * DEMO_CONTENT
 * Tendholt — Service Business CRM LiveActivityRail event pool. Written
 * for appointment-based businesses: bookings, clients, payments, reminders,
 * reviews and loyalty tiers.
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
    id: "booking-confirmed",
    iconName: "check-circle",
    title: "Booking confirmed",
    meta: "Helena R. · Thu 10:00",
    badge: "+1",
    badgeTone: "success",
  },
  {
    id: "new-client",
    iconName: "user-plus",
    title: "New client",
    meta: "booking page · D. Hartmann",
    badge: "+1",
    badgeTone: "success",
  },
  {
    id: "package-sold",
    iconName: "arrow-up-right",
    title: "Package sold",
    meta: "5 × Deep Tissue · £340",
    badge: "+£340",
    badgeTone: "info",
  },
  {
    id: "payment-received",
    iconName: "check-circle",
    title: "Payment received",
    meta: "Wren O. · £75",
    badge: "+£75",
    badgeTone: "success",
  },
  {
    id: "reminder-sent",
    iconName: "bell",
    title: "Reminder sent",
    meta: "tomorrow · 14 clients",
    badge: "sent",
    badgeTone: "neutral",
  },
  {
    id: "review-received",
    iconName: "check-circle",
    title: "5★ review",
    meta: "Priya S. · Google",
    badge: "★★★★★",
    badgeTone: "success",
  },
  {
    id: "followup-due",
    iconName: "triangle-alert",
    title: "Follow-up due",
    meta: "Tom F. · 8 weeks since last visit",
    badge: "due",
    badgeTone: "warning",
  },
  {
    id: "visit-completed",
    iconName: "check-circle",
    title: "Visit completed",
    meta: "Aisha K. · Hot Stone",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "referral-received",
    iconName: "user-plus",
    title: "Referral received",
    meta: "from L. Marchand",
    badge: "+1",
    badgeTone: "success",
  },
  {
    id: "payment-overdue",
    iconName: "bell",
    title: "Payment overdue",
    meta: "Marcus W. · 14 days",
    badge: "late",
    badgeTone: "warning",
  },
  {
    id: "waitlist-filled",
    iconName: "activity",
    title: "Waitlist slot filled",
    meta: "Fri 11:30 · Nina B.",
    badge: "ok",
    badgeTone: "info",
  },
  {
    id: "tier-upgrade",
    iconName: "arrow-up-right",
    title: "Loyalty tier reached",
    meta: "James O. · Silver",
    badge: "Silver",
    badgeTone: "success",
  },
];
