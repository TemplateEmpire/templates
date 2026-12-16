/* DEMO_CONTENT
 * TerraLedger: LiveActivityRail event pool.
 *
 * Domain-tailored for a climate-tech / ESG / emissions ledger: scope-1
 * emission recordings, carbon offset purchases, ISO audits, renewable
 * PPA switches, supplier ratings, footprint calculations, net-zero
 * targets, B-Corp certifications, threshold overshoots, TCFD disclosures,
 * MSCI ESG score moves, offset retirements. Sample
 * events: connect your own data before you publish.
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
    id: "emission-recorded",
    iconName: "triangle-alert",
    title: "Emission recorded",
    meta: "Scope 1 · 12.4 tCO₂e",
    badge: "+12.4",
    badgeTone: "warning",
  },
  {
    id: "offset-purchased",
    iconName: "check-circle",
    title: "Offset purchased",
    meta: "Verra · forest restoration",
    badge: "-50t",
    badgeTone: "success",
  },
  {
    id: "audit-passed",
    iconName: "check-circle",
    title: "Audit passed",
    meta: "ISO 14064 · 2026 cycle",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "renewable-switched",
    iconName: "zap",
    title: "Renewable switched",
    meta: "wind PPA · 24 MWh/yr",
    badge: "+24",
    badgeTone: "success",
  },
  {
    id: "supplier-rated",
    iconName: "arrow-up-right",
    title: "Supplier rated",
    meta: "Acme Mfg · A → AA",
    badge: "up",
    badgeTone: "success",
  },
  {
    id: "footprint-calc",
    iconName: "activity",
    title: "Footprint calculated",
    meta: "Q1 2026 · 1,840 tCO₂e",
    badge: "-",
    badgeTone: "info",
  },
  {
    id: "target-set",
    iconName: "circle-dot",
    title: "Target set",
    meta: "Net zero · 2040",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "certification-issued",
    iconName: "check-circle",
    title: "Certification issued",
    meta: "B-Corp · 91 pts",
    badge: "live",
    badgeTone: "success",
  },
  {
    id: "alert-overshoot",
    iconName: "bell",
    title: "Threshold overshoot",
    meta: "Scope 3 · 102% of cap",
    badge: "over",
    badgeTone: "warning",
  },
  {
    id: "report-filed",
    iconName: "check-circle",
    title: "Disclosure filed",
    meta: "TCFD · 2025 annual",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "esg-score",
    iconName: "arrow-up-right",
    title: "ESG score updated",
    meta: "MSCI · A → AA",
    badge: "up",
    badgeTone: "success",
  },
  {
    id: "offset-retired",
    iconName: "check-circle",
    title: "Offset retired",
    meta: "1,200 t · Gold Standard",
    badge: "-1200t",
    badgeTone: "success",
  },
];
