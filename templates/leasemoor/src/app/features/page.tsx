import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight, Building2, Users, FileText, Wrench, DollarSign,
  BarChart3, Map, Shield, Bell, Calendar, Search, Home,
} from "lucide-react";
import SiteShell from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Property listings, tenant management, lease tracking, maintenance, payments, and analytics, all in one platform.",
};

const FEATURES = [
  {
    icon: Building2,
    title: "Property Listings",
    description:
      "Create rich property listings with photos, floor plans, and virtual tours. Syndicate to MLS and major listing portals automatically.",
  },
  {
    icon: Users,
    title: "Tenant Management",
    description:
      "Full tenant directory with lease terms, contact info, payment history, and communication logs. Track every interaction.",
  },
  {
    icon: FileText,
    title: "Lease Tracking",
    description:
      "Digital lease management with automated expiration alerts, renewal workflows, and e-signature integration via DocuSign.",
  },
  {
    icon: Wrench,
    title: "Maintenance Requests",
    description:
      "Tenants submit requests through a self-service portal. Assign vendors, track costs, and close tickets, all from one dashboard.",
  },
  {
    icon: DollarSign,
    title: "Rent Collection & Payments",
    description:
      "Automated rent collection via ACH, card, or check. Late fee calculations, payment receipts, and financial reconciliation built in.",
  },
  {
    icon: BarChart3,
    title: "Financial Reports",
    description:
      "Income statements, expense tracking, cash flow analysis, and tax-ready reports. Export to CSV or connect to QuickBooks.",
  },
  {
    icon: Home,
    title: "Vacancy Tracking",
    description:
      "Monitor vacant units, days-on-market, turnover costs, and listing performance. Reduce vacancy with automated marketing.",
  },
  {
    icon: Map,
    title: "Portfolio Map View",
    description:
      "See all your properties on an interactive map. Filter by status, occupancy, and revenue. Drill into any property with one click.",
  },
  {
    icon: Search,
    title: "Property Search",
    description:
      "Powerful search across your portfolio with filters for asset type, price range, occupancy, and location.",
  },
  {
    icon: Calendar,
    title: "Showing Scheduler",
    description:
      "Coordinate showings with prospects. Calendar sync, automated confirmations, and feedback collection after each visit.",
  },
  {
    icon: Bell,
    title: "Smart Notifications",
    description:
      "Lease expirations, late payments, maintenance emergencies, and showing confirmations: stay informed without the noise.",
  },
  {
    icon: Shield,
    title: "Security & Compliance",
    description:
      "Role-based access, audit logs, AES-256 encryption at rest, TLS 1.3 in transit, and privacy request workflows built in.",
  },
];

export default function FeaturesPage() {
  return (
    <SiteShell>
      <div>
        {/* Hero */}
        <section
          className="section-py-lg px-4 text-center border-b"
          style={{ borderColor: "var(--scrim-white-06)" }}
        >
          <div className="mx-auto max-w-2xl">
            <p
              className="text-sm font-semibold uppercase tracking-widest mb-4"
              style={{ color: "var(--brand-accent-text)" }}
            >
              Features
            </p>
            <h1
              className="font-display text-(length:--step-5) font-bold tracking-tight mb-6"
              style={{ color: "var(--text-primary)" }}
            >
              Everything you need to manage properties
            </h1>
            <p
              className="text-(length:--step-0) leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              From listing a property to collecting rent and generating tax reports, Leasemoor covers the
              entire property management lifecycle.
            </p>
          </div>
        </section>

        {/* Feature grid */}
        <section className="section-py px-4" aria-labelledby="features-heading">
          <h2 id="features-heading" className="sr-only">All features</h2>
          <div className="mx-auto max-w-5xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border p-6"
                  style={{
                    background: "var(--bg-surface)",
                    borderColor: "var(--scrim-white-08)",
                  }}
                >
                  <div
                    className="flex h-10 w-10 items-center justify-center rounded-xl mb-4"
                    style={{ background: "var(--brand-accent-subtle)" }}
                  >
                    <Icon size={20} style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
                  </div>
                  <h3
                    className="font-semibold text-sm mb-2"
                    style={{ color: "var(--text-primary)" }}
                  >
                    {f.title}
                  </h3>
                  <p
                    className="text-sm leading-relaxed"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {f.description}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* CTA */}
        <section
          className="section-py px-4 border-t text-center"
          style={{ borderColor: "var(--scrim-white-06)" }}
        >
          <div className="mx-auto max-w-lg">
            <h2
              className="font-display text-2xl font-bold mb-4"
              style={{ color: "var(--text-primary)" }}
            >
              Ready to simplify property management?
            </h2>
            <p className="text-sm mb-8" style={{ color: "var(--text-secondary)" }}>
              Start your 14-day free trial. No credit card required.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register/">
                <Button size="lg">
                  Start free trial <ArrowRight size={16} />
                </Button>
              </Link>
              <Link href="/pricing/">
                <Button size="lg" variant="outline">View pricing</Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
