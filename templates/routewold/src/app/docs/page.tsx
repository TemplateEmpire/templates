import type { Metadata } from "next";
import Link from "next/link";
import {
  Rocket,
  Navigation2,
  Package,
  Warehouse,
  BarChart3,
  Plug,
  ArrowRight,
  FileText,
  Truck,
  Users,
  Fuel,
  ShieldCheck,
} from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Documentation",
  description: `Everything you need to get started with ${SITE.name}. Guides, API reference, and integration docs.`,
};

const DOC_SECTIONS = [
  {
    icon: Rocket,
    title: "Getting Started",
    description: "Create your account, add your first vehicle, and start tracking your fleet in under five minutes.",
    topics: [
      "Quick-start guide",
      "Add your first vehicle",
      "Invite your team",
    ],
  },
  {
    icon: Navigation2,
    title: "Route Planning",
    description: "Create multi-stop routes, set time-window constraints, and compare optimiser suggestions side-by-side.",
    topics: [
      "Route planner basics",
      "Optimisation settings",
      "Traffic-aware routing",
    ],
  },
  {
    icon: Truck,
    title: "Fleet Tracking",
    description: "Real-time GPS tracking, geofences, breadcrumb trails, and fleet status monitoring.",
    topics: [
      "Live tracking setup",
      "Geofence configuration",
      "Vehicle status badges",
    ],
  },
  {
    icon: Package,
    title: "Shipments & Delivery",
    description: "Track shipments from dispatch to delivery. Proof-of-delivery capture and customer notifications.",
    topics: [
      "Shipment lifecycle",
      "POD capture setup",
      "Customer tracking page",
    ],
  },
  {
    icon: Users,
    title: "Driver Management",
    description: "Driver profiles, performance scorecards, hours-of-service tracking, and in-app communications.",
    topics: [
      "Driver profiles",
      "HOS compliance",
      "Performance metrics",
    ],
  },
  {
    icon: Warehouse,
    title: "Warehouse Inventory",
    description: "Multi-zone stock tracking with min/max thresholds, low-stock alerts, and receiving workflows.",
    topics: [
      "Inventory setup",
      "Stock alerts",
      "Zone management",
    ],
  },
  {
    icon: Fuel,
    title: "Fuel & Maintenance",
    description: "Fuel log tracking, service scheduling, and cost analysis per vehicle.",
    topics: [
      "Fuel log entry",
      "Service scheduling",
      "Cost reports",
    ],
  },
  {
    icon: ShieldCheck,
    title: "Compliance",
    description: "Document expiry tracking, pre-trip inspections, and audit-ready compliance dashboards.",
    topics: [
      "Document tracking",
      "Inspection checklists",
      "Compliance reports",
    ],
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    description: "On-time delivery rates, fuel efficiency, dwell times, and SLA performance dashboards.",
    topics: [
      "Dashboard overview",
      "Custom reports",
      "Data export",
    ],
  },
  {
    icon: Plug,
    title: "API & Integrations",
    description: "RESTful API with full OpenAPI docs. Webhooks plus native connectors for major ERP, CRM, and e-commerce platforms.",
    topics: [
      "REST API reference",
      "Webhook setup",
      "ERP integrations",
    ],
  },
];

const POPULAR_GUIDES = [
  { title: "Add your first vehicle", description: "From zero to a tracked vehicle in under two minutes. Includes GPS setup and driver assignment.", href: "/app/vehicles/" },
  { title: "Set up route optimisation", description: "Configure multi-stop routes with time-window constraints and traffic-aware re-routing.", href: "/app/route-optimizer/" },
  { title: "Enable proof of delivery", description: "Set up signature, photo, and barcode capture for your delivery drivers.", href: "/driver-portal/my-routes/" },
];

export default function DocsPage() {
  return (
    <SiteShell>
      <div style={{ paddingTop: "clamp(5rem, 10vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }} className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-7xl">
          {/* Hero */}
          <div className="text-center mb-16 border-b border-[var(--border-subtle)] pb-16">
            <div className="mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-[var(--accent-subtle)]">
              <FileText className="size-8 text-[var(--accent-text)]" aria-hidden="true" />
            </div>
            <h1 className="font-bold text-[var(--text-primary)] mb-4" style={{ fontSize: "var(--fs-4xl)" }}>Documentation</h1>
            <p className="mx-auto max-w-xl text-[var(--text-secondary)]" style={{ fontSize: "var(--fs-lg)" }}>
              Everything you need to set up {SITE.name}, manage your fleet, and integrate with your existing tools.
            </p>
          </div>

          {/* Grid */}
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-16">
            {DOC_SECTIONS.map((section) => (
              <div key={section.title} className="group flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 hover:border-[var(--accent)]/40 transition-colors">
                <div className="mb-4 flex size-10 items-center justify-center rounded-lg bg-[var(--accent-subtle)]">
                  <section.icon className="size-5 text-[var(--accent-text)]" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-base)" }}>{section.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">{section.description}</p>
                <ul className="mt-4 space-y-2 border-t border-[var(--border-subtle)] pt-4">
                  {section.topics.map((topic) => (
                    <li key={topic} className="flex items-center gap-2 text-sm text-[var(--text-secondary)]">
                      <span className="size-1 shrink-0 rounded-full bg-[var(--accent)]" aria-hidden="true" />
                      {topic}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* Popular guides */}
          <div className="border-t border-[var(--border-subtle)] pt-16">
            <h2 className="mb-10 text-center font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-2xl)" }}>Popular guides</h2>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
              {POPULAR_GUIDES.map((guide) => (
                <Link key={guide.title} href={guide.href} className="group flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 hover:border-[var(--accent)]/40 transition-colors">
                  <h3 className="font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)]">{guide.title}</h3>
                  <p className="mt-2 flex-1 text-sm text-[var(--text-secondary)]">{guide.description}</p>
                  <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--accent-text)]">
                    Open the page <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
