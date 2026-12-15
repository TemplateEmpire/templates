/* DEMO_CONTENT
 * Locale — Travel/Hospitality LiveActivityRail event pool.
 * Domain-tailored for hotel / property-management dashboards: bookings,
 * check-ins, guest reviews, occupancy, VIP arrivals, ADR records,
 * cancellations, amenity requests, shuttles, complaints and repeat
 * guest signals.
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
    id: "booking-confirmed",
    iconName: "check-circle",
    title: "Booking confirmed",
    meta: "Helena R. · Suite 401",
    badge: "+1",
    badgeTone: "success",
  },
  {
    id: "checkin-complete",
    iconName: "user-plus",
    title: "Check-in complete",
    meta: "Wren O. · room 218",
    badge: "ok",
    badgeTone: "info",
  },
  {
    id: "review-five-star",
    iconName: "check-circle",
    title: "5★ review",
    meta: "verified guest · J.M.",
    badge: "★★★★★",
    badgeTone: "success",
  },
  {
    id: "occupancy-high",
    iconName: "arrow-up-right",
    title: "High occupancy",
    meta: "weekend · 94% booked",
    badge: "high",
    badgeTone: "success",
  },
  {
    id: "guest-vip",
    iconName: "circle-dot",
    title: "VIP guest arriving",
    meta: "L. Marchand · 14:00",
    badge: "VIP",
    badgeTone: "info",
  },
  {
    id: "restaurant-reserved",
    iconName: "activity",
    title: "Restaurant reserved",
    meta: "rooftop · party of 4",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "adr-record",
    iconName: "arrow-up-right",
    title: "ADR record set",
    meta: "Q1 · £342/night avg",
    badge: "up",
    badgeTone: "success",
  },
  {
    id: "cancellation",
    iconName: "triangle-alert",
    title: "Cancellation",
    meta: "stay 22-24 May · refund",
    badge: "-",
    badgeTone: "warning",
  },
  {
    id: "amenity-added",
    iconName: "activity",
    title: "Amenity added",
    meta: "suite 308 · champagne",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "shuttle-booked",
    iconName: "circle-dot",
    title: "Shuttle booked",
    meta: "airport · 09:30",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "complaint-resolved",
    iconName: "check-circle",
    title: "Complaint resolved",
    meta: "noise · 14 min response",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "repeat-guest",
    iconName: "user-plus",
    title: "Repeat guest",
    meta: "6th stay · platinum tier",
    badge: "VIP",
    badgeTone: "success",
  },
];
