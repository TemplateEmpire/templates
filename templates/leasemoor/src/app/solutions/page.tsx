import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Building2, Users, Briefcase, Check } from "lucide-react";
import SiteShell from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Solutions",
  description:
    "Leasemoor serves landlords, property managers, and real estate agencies with tailored workflows.",
};

const SOLUTIONS = [
  {
    icon: Building2,
    title: "For Landlords",
    subtitle: "Independent property owners managing 1-20 units",
    benefits: [
      "Collect rent online with automated reminders",
      "Track maintenance requests and vendor costs",
      "Generate tax-ready income and expense reports",
      "Screen tenants with integrated background checks",
      "Store leases and documents in one secure place",
    ],
    cta: "Start free trial",
    href: "/register/",
  },
  {
    icon: Users,
    title: "For Property Managers",
    subtitle: "Professional managers handling 20-500+ units across multiple owners",
    benefits: [
      "Multi-portfolio dashboard with owner-level reporting",
      "Automated lease renewal workflows and expiration alerts",
      "Vendor management with work order tracking",
      "Tenant portal for self-service payments and requests",
      "White-label branding with your company logo",
      "Bulk operations for rent adjustments and notices",
    ],
    cta: "Start free trial",
    href: "/register/",
  },
  {
    icon: Briefcase,
    title: "For Real Estate Agencies",
    subtitle: "Brokerages and agent teams selling and leasing properties",
    benefits: [
      "MLS auto-sync and listing syndication",
      "Lead CRM with automated follow-up sequences",
      "Showing scheduler with calendar sync",
      "Agent performance dashboards and commission tracking",
      "Custom domain and white-label property pages",
      "API access for custom integrations",
    ],
    cta: "Contact sales",
    href: "/about/#contact",
  },
];

export default function SolutionsPage() {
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
              Solutions
            </p>
            <h1
              className="font-display text-(length:--step-5) font-bold tracking-tight mb-6"
              style={{ color: "var(--text-primary)" }}
            >
              Built for every role in real estate
            </h1>
            <p
              className="text-(length:--step-0) leading-relaxed"
              style={{ color: "var(--text-secondary)" }}
            >
              Whether you own three rental units or manage a portfolio of 500, Leasemoor adapts to your workflow.
            </p>
          </div>
        </section>

        {/* Solution cards */}
        <section className="section-py px-4" aria-labelledby="solutions-heading">
          <h2 id="solutions-heading" className="sr-only">Solutions by role</h2>
          <div className="mx-auto max-w-4xl space-y-8">
            {SOLUTIONS.map((s) => {
              const Icon = s.icon;
              return (
                <div
                  key={s.title}
                  className="rounded-2xl border p-8"
                  style={{
                    background: "var(--bg-surface)",
                    borderColor: "var(--scrim-white-08)",
                  }}
                >
                  <div className="flex items-center gap-3 mb-2">
                    <div
                      className="flex h-10 w-10 items-center justify-center rounded-xl"
                      style={{ background: "var(--brand-accent-subtle)" }}
                    >
                      <Icon size={20} style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
                    </div>
                    <div>
                      <h3
                        className="font-display text-xl font-bold"
                        style={{ color: "var(--text-primary)" }}
                      >
                        {s.title}
                      </h3>
                      <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                        {s.subtitle}
                      </p>
                    </div>
                  </div>
                  <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {s.benefits.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2.5 text-sm"
                        style={{ color: "var(--text-secondary)" }}
                      >
                        <Check
                          size={14}
                          className="mt-0.5 shrink-0"
                          style={{ color: "var(--status-active-text)" }}
                          aria-hidden="true"
                        />
                        {b}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6">
                    <Link href={s.href}>
                      <Button>
                        {s.cta} <ArrowRight size={15} />
                      </Button>
                    </Link>
                  </div>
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
              Not sure which plan fits?
            </h2>
            <p className="text-sm mb-8" style={{ color: "var(--text-secondary)" }}>
              Book a 20-minute call with our team. We will walk you through the platform.
            </p>
            <Link href="/pricing/">
              <Button size="lg" variant="outline">
                Compare plans <ArrowRight size={16} />
              </Button>
            </Link>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
