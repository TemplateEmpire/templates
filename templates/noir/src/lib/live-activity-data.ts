/*
 * DEMO_CONTENT
 * Noir LiveActivityRail event pool — luxury e-commerce surface. Events cover the
 * rhythm of a high-touch retail business: orders placed, VIP memberships,
 * restock alerts, gift wrap bookings, atelier visits, returns, shipments,
 * waitlist clears, private-sale invites, bespoke confirmations, 5-star reviews,
 * payment failures.
 *
 * `ActivityEvent[]` referencing icons by `iconName` so the pool can be passed
 * from a Server Component to the Client Component rail without the React-element
 * pitfall.
 *
 * Developers replace the entries here with their real commerce feed (Shopify
 * Plus, Centra, Magento, etc.). Keep 12+ entries so the rolling cursor cycles
 * through a meaningful window before repeating.
 */

import type { ActivityEvent } from "@/components/ui/live-activity-rail";

export const LIVE_ACTIVITY_EVENTS: ReadonlyArray<ActivityEvent> = [
  {
    id: "order-placed",
    iconName: "check-circle",
    title: "Order placed",
    meta: "L. Marchand · $1,920",
    badge: "+$1.9k",
    badgeTone: "success",
  },
  {
    id: "vip-signup",
    iconName: "user-plus",
    title: "VIP membership",
    meta: "Helena Reyes · Platinum",
    badge: "Platinum",
    badgeTone: "success",
  },
  {
    id: "restock-alert",
    iconName: "triangle-alert",
    title: "Restock alert",
    meta: "Arc Mini Bag · 2 left",
    badge: "low",
    badgeTone: "warning",
  },
  {
    id: "gift-wrap",
    iconName: "activity",
    title: "Gift wrap booked",
    meta: "order #3942 · monogram",
    badge: "Ready",
    badgeTone: "neutral",
  },
  {
    id: "atelier-visit",
    iconName: "circle-dot",
    title: "Atelier visit booked",
    meta: "Wed 11:00 · Mayfair",
    badge: "Booked",
    badgeTone: "info",
  },
  {
    id: "return-processed",
    iconName: "arrow-up-right",
    title: "Return processed",
    meta: "order #3819 · refunded",
    badge: "refund",
    badgeTone: "info",
  },
  {
    id: "shipment-delivered",
    iconName: "check-circle",
    title: "Shipment delivered",
    meta: "Geneva · signed",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "waitlist-clear",
    iconName: "arrow-up-right",
    title: "Waitlist cleared",
    meta: "Saffiano clutch · 14 placed",
    badge: "+14",
    badgeTone: "success",
  },
  {
    id: "private-sale",
    iconName: "bell",
    title: "Private sale invite",
    meta: "tier 1 · 240 sent",
    badge: "Sent",
    badgeTone: "neutral",
  },
  {
    id: "bespoke-confirmed",
    iconName: "check-circle",
    title: "Bespoke confirmed",
    meta: "custom · 6-week lead",
    badge: "ok",
    badgeTone: "info",
  },
  {
    id: "review-five-star",
    iconName: "check-circle",
    title: "5★ review",
    meta: "verified buyer · S.K.",
    badge: "★★★★★",
    badgeTone: "success",
  },
  {
    id: "payment-failed",
    iconName: "triangle-alert",
    title: "Payment failed",
    meta: "order #4012 · retry",
    badge: "fail",
    badgeTone: "error",
  },
];
