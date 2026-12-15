/* DEMO_CONTENT
 * Mise — Food & Beverage LiveActivityRail event pool.
 * Domain-tailored for restaurant / F&B dashboards: covers placed,
 * reservations, reviews, inventory levels, supplier deliveries, shift
 * handovers, table turns, complaints, full-house signals, prep status,
 * and mise en place readiness.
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
    id: "order-placed",
    iconName: "check-circle",
    title: "Order placed",
    meta: "table 14 · 4 covers",
    badge: "+1",
    badgeTone: "success",
  },
  {
    id: "reservation-confirmed",
    iconName: "user-plus",
    title: "Reservation confirmed",
    meta: "Sat 19:30 · party of 6",
    badge: "+1",
    badgeTone: "success",
  },
  {
    id: "review-five-star",
    iconName: "check-circle",
    title: "5★ review",
    meta: "verified diner",
    badge: "★★★★★",
    badgeTone: "success",
  },
  {
    id: "inventory-low",
    iconName: "triangle-alert",
    title: "Inventory low",
    meta: "côte de boeuf · 4 left",
    badge: "low",
    badgeTone: "warning",
  },
  {
    id: "supplier-arrived",
    iconName: "activity",
    title: "Supplier arrived",
    meta: "Ada Farms · 14 crates",
    badge: "ok",
    badgeTone: "info",
  },
  {
    id: "shift-handover",
    iconName: "circle-dot",
    title: "Shift handover",
    meta: "front-of-house · 6 staff",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "table-turn",
    iconName: "arrow-up-right",
    title: "Table turned",
    meta: "14 → re-seated · 4 min",
    badge: "fast",
    badgeTone: "success",
  },
  {
    id: "complaint-flagged",
    iconName: "bell",
    title: "Complaint flagged",
    meta: "wait time · table 8",
    badge: "flag",
    badgeTone: "warning",
  },
  {
    id: "bookings-full",
    iconName: "arrow-up-right",
    title: "Bookings full",
    meta: "Sat · waitlist 12",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "prep-complete",
    iconName: "check-circle",
    title: "Prep complete",
    meta: "service ready · 18:00",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "birthday-noted",
    iconName: "activity",
    title: "Birthday noted",
    meta: "table 22 · candle requested",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "mep-low",
    iconName: "triangle-alert",
    title: "Mise en place low",
    meta: "fish stock · 2L",
    badge: "low",
    badgeTone: "warning",
  },
];
