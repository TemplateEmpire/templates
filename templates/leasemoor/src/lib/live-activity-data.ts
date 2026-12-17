/*
 * DEMO_CONTENT
 * Leasemoor — LiveActivityRail event pool.
 *
 * Domain-appropriate signals for a real estate listings platform — new listings,
 * inquiries, tour bookings, accepted offers, valuations, mortgage approvals,
 * contract signings, lead scoring.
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
    id: "listing-published",
    iconName: "arrow-up-right",
    title: "Listing published",
    meta: "42 Mill Lane · £685k",
    badge: "live",
    badgeTone: "success",
  },
  {
    id: "inquiry-received",
    iconName: "user-plus",
    title: "Enquiry received",
    meta: "2-bed apt · viewing req",
    badge: "+1",
    badgeTone: "success",
  },
  {
    id: "tour-booked",
    iconName: "circle-dot",
    title: "Tour booked",
    meta: "Wed 14:00 · agent: H.R.",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "offer-accepted",
    iconName: "check-circle",
    title: "Offer accepted",
    meta: "£642k · cash buyer",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "price-reduced",
    iconName: "triangle-alert",
    title: "Price reduced",
    meta: "8 Elm Crescent · -£10k",
    badge: "down",
    badgeTone: "warning",
  },
  {
    id: "valuation-complete",
    iconName: "activity",
    title: "Valuation complete",
    meta: "33 Birch Rd · £498k",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "mortgage-approved",
    iconName: "check-circle",
    title: "Mortgage approved",
    meta: "buyer · L. Marchand",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "contract-signed",
    iconName: "check-circle",
    title: "Contract signed",
    meta: "exchange complete",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "inspection-passed",
    iconName: "check-circle",
    title: "Inspection passed",
    meta: "no major issues",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "chain-formed",
    iconName: "arrow-up-right",
    title: "Chain formed",
    meta: "4 transactions linked",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "lead-scored",
    iconName: "arrow-up-right",
    title: "Lead scored",
    meta: "hot · 92/100",
    badge: "up",
    badgeTone: "success",
  },
  {
    id: "viewing-no-show",
    iconName: "bell",
    title: "Viewing no-show",
    meta: "rescheduled",
    badge: "miss",
    badgeTone: "warning",
  },
];
