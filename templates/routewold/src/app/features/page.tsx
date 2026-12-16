import type { Metadata } from "next";
import Link from "next/link";
import {
  Navigation,
  Navigation2,
  Warehouse,
  Users,
  BarChart3,
  Bell,
  Fuel,
  Wrench,
  ShieldCheck,
  MapPin,
  Truck,
  ArrowRight,
  Clock,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Fleet tracking, route optimisation, driver management, fuel tracking, maintenance scheduling, and compliance, all in one platform.",
};

const FEATURE_BLOCKS = [
  {
    icon: Navigation,
    title: "Real-time Fleet Tracking",
    description:
      "Live GPS positions updated every 30 seconds. See your entire fleet on one map with route overlays, geofence alerts, and breadcrumb trails.",
    details: ["30-second GPS refresh", "Geofence entry/exit triggers", "Route polyline overlays", "Historical breadcrumb trails"],
  },
  {
    icon: Navigation2,
    title: "Route Optimisation",
    description:
      "Multi-stop route solver with live traffic reroutes cuts drive time by up to 23%. Respects time windows, driver HOS, and vehicle capacity.",
    details: ["Multi-stop route planner", "Before/after time comparison", "Traffic-aware re-routing", "Time-window constraint solver"],
  },
  {
    icon: Users,
    title: "Driver Management",
    description:
      "Driver profiles with performance scorecards, hours-of-service compliance tracking, and instant in-app communications.",
    details: ["Performance scorecards", "HOS compliance tracking", "Digital driver assignments", "In-app messaging"],
  },
  {
    icon: Fuel,
    title: "Fuel Tracking",
    description:
      "Log every fill-up, monitor consumption per vehicle, and identify inefficiencies with km/l trends and cost breakdowns.",
    details: ["Per-vehicle fuel logs", "Cost-per-km analysis", "Efficiency trend charts", "Fuel theft anomaly alerts"],
  },
  {
    icon: Wrench,
    title: "Maintenance Scheduling",
    description:
      "Calendar-style PM scheduling with odometer and date-based intervals. Never miss a service: get alerts before thresholds are breached.",
    details: ["Scheduled & unscheduled tracking", "Odometer-based intervals", "Cost tracking per vehicle", "Mechanic assignment"],
  },
  {
    icon: ShieldCheck,
    title: "Compliance & Inspections",
    description:
      "Track MOT certificates, insurance, tachograph calibrations, and operator licences. Colour-coded expiry warnings keep you audit-ready.",
    details: ["Document expiry tracking", "Pre-trip inspection checklists", "Compliance dashboard", "Audit-ready reports"],
  },
  {
    icon: Warehouse,
    title: "Warehouse Inventory",
    description:
      "Real-time stock levels across all locations. Low-stock alerts, inbound receiving logs, and outbound dispatch summaries.",
    details: ["Multi-zone stock tracking", "Min/max threshold alerts", "SKU-level granularity", "Zone-based organisation"],
  },
  {
    icon: MapPin,
    title: "Delivery Tracking & POD",
    description:
      "Door-to-door delivery tracking with proof-of-delivery capture, signatures, photos, and barcode scans, all geotagged and timestamped.",
    details: ["Signature capture", "Photo proof uploads", "Barcode scan verification", "Geofence-gated POD"],
  },
  {
    icon: Truck,
    title: "Dispatch Board",
    description:
      "Drag-and-drop dispatch with driver timelines, priority queues, and real-time route previews. Assign, reassign, and track from one screen.",
    details: ["Drag-and-drop assignment", "Priority queue management", "Time-window scheduling", "Route preview on assign"],
  },
  {
    icon: BarChart3,
    title: "Analytics & Reporting",
    description:
      "On-time delivery rates, fuel efficiency, dwell times, and SLA performance dashboards with exportable reports.",
    details: ["Weekly/monthly trend reports", "On-time delivery KPIs", "Fuel cost analysis", "Exportable PDF/CSV"],
  },
  {
    icon: Bell,
    title: "Smart Alerts",
    description:
      "Custom threshold alerts for delays, low fuel, customs holds, maintenance due, and critical stock levels. Multi-channel delivery.",
    details: ["Push, email, and webhook", "Custom threshold rules", "Severity-based routing", "Acknowledgement tracking"],
  },
  {
    icon: Clock,
    title: "Hours of Service",
    description:
      "Automatic driving-time logging with EU/UK tachograph compliance. Real-time warnings before drivers breach daily or weekly limits.",
    details: ["Automatic time logging", "EU/UK regulation support", "Break reminder alerts", "Weekly hour summaries"],
  },
];

export default function FeaturesPage() {
  return (
    <SiteShell>
      <div style={{ paddingTop: "clamp(5rem, 10vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }} className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Hero */}
          <div className="text-center mb-16">
            <Badge variant="blue" className="inline-flex mb-4">
              Platform capabilities
            </Badge>
            <h1
              className="font-bold text-balance text-[var(--text-primary)] mb-5"
              style={{ fontSize: "var(--fs-5xl)" }}
            >
              Everything your fleet{" "}
              <span className="text-[var(--accent-text)]">needs</span>
            </h1>
            <p
              className="text-[var(--text-secondary)] max-w-2xl mx-auto text-pretty"
              style={{ fontSize: "var(--fs-lg)" }}
            >
              From live GPS tracking to warehouse inventory, one platform
              replaces five tools. Built for fleet operators who need full
              visibility and zero guesswork.
            </p>
          </div>

          {/* Feature grid */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURE_BLOCKS.map((feat) => (
              <div
                key={feat.title}
                className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 hover:border-[var(--border-default)] transition-colors"
              >
                <div className="mb-4 flex size-11 items-center justify-center rounded-lg bg-[var(--accent-subtle)] group-hover:bg-[var(--accent)] transition-colors duration-300">
                  <feat.icon
                    className="size-5 text-[var(--accent-text)] group-hover:text-[var(--accent-foreground)] transition-colors duration-300"
                    aria-hidden="true"
                  />
                </div>
                <h3
                  className="font-semibold text-[var(--text-primary)] mb-2"
                  style={{ fontSize: "var(--fs-base)" }}
                >
                  {feat.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
                  {feat.description}
                </p>
                <ul className="space-y-1.5 border-t border-[var(--border-subtle)] pt-4">
                  {feat.details.map((d) => (
                    <li key={d} className="flex items-center gap-2 text-xs text-[var(--text-secondary)]">
                      <span className="size-1 rounded-full bg-[var(--accent)] flex-shrink-0" aria-hidden="true" />
                      {d}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-16 text-center">
            <Button size="lg" asChild>
              <Link href="/register/">
                Start free
                <ArrowRight className="size-4" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
