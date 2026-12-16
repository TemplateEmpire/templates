/* DEMO_CONTENT
 * SpendArc SpendArc — LiveActivityRail event pool.
 *
 * Domain-tailored for a fintech / payments / spend-management platform:
 * inbound payments, payouts, card issuance, anomalous transactions,
 * invoice payments, KYC verification, chargebacks, low-balance alerts,
 * FX conversion, subscription pauses, ACH clears, card limit changes.
 * Replaces the generic pool — developers must swap in their real
 * ledger telemetry before publishing.
 *
 * Icons are referenced by string identifier (`iconName`) — see the
 * `ICON_MAP` export in `src/components/ui/live-activity-rail.tsx` for
 * the available keys. Keeping events serializable lets a Server
 * Component fetch / shape the pool and hand it straight to the Client
 * Component rail.
 *
 * Keep at least 12+ entries so the rail's rolling cursor cycles through
 * a meaningful window before repeating. */

import type { ActivityEvent } from "@/components/ui/live-activity-rail";

export const LIVE_ACTIVITY_EVENTS: ReadonlyArray<ActivityEvent> = [
  {
    id: "payment-received",
    iconName: "arrow-up-right",
    title: "Payment received",
    meta: "Northwind Co. · USD",
    badge: "+$4,820",
    badgeTone: "success",
  },
  {
    id: "payout-initiated",
    iconName: "activity",
    title: "Payout initiated",
    meta: "Helena Reyes · ACH",
    badge: "-$2,400",
    badgeTone: "info",
  },
  {
    id: "card-issued",
    iconName: "circle-dot",
    title: "Card issued",
    meta: "team-virtual · GBP",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "transaction-flagged",
    iconName: "triangle-alert",
    title: "Transaction flagged",
    meta: "anomalous · review",
    badge: "review",
    badgeTone: "warning",
  },
  {
    id: "invoice-paid",
    iconName: "check-circle",
    title: "Invoice paid",
    meta: "INV-1042 · Acme Inc",
    badge: "+$1,420",
    badgeTone: "success",
  },
  {
    id: "kyc-verified",
    iconName: "user-plus",
    title: "KYC verified",
    meta: "Wren Okafor",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "chargeback-opened",
    iconName: "bell",
    title: "Chargeback opened",
    meta: "TXN-39281 · disputed",
    badge: "dispute",
    badgeTone: "error",
  },
  {
    id: "balance-low",
    iconName: "triangle-alert",
    title: "Low balance alert",
    meta: "ops account · <$5k",
    badge: "low",
    badgeTone: "warning",
  },
  {
    id: "fx-converted",
    iconName: "arrow-up-right",
    title: "FX converted",
    meta: "GBP→USD · 1.27",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "recurring-paused",
    iconName: "activity",
    title: "Subscription paused",
    meta: "starter plan · 2 days",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "ach-cleared",
    iconName: "check-circle",
    title: "ACH cleared",
    meta: "vendor payout · batch",
    badge: "+$18.2k",
    badgeTone: "success",
  },
  {
    id: "limit-raised",
    iconName: "arrow-up-right",
    title: "Limit raised",
    meta: "card-04 · $50k",
    badge: "up",
    badgeTone: "success",
  },
];
