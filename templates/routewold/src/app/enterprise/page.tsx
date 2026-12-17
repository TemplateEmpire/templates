import type { Metadata } from "next";
import Link from "next/link";
import { Shield, Building2, Users, Globe, Headphones, ArrowRight, Check } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Enterprise",
  description: `${SITE.name} for large logistics operations and 3PLs. Multi-depot support, SSO, SLA reporting, and dedicated account management.`,
};

const ENTERPRISE_FEATURES = [
  { icon: Building2, title: "Multi-Depot Support", description: "Manage vehicles, drivers, and inventory across unlimited depots from a single dashboard." },
  { icon: Shield, title: "SSO & Security", description: "SAML 2.0 SSO, role-based access control, and audit logs. Export the logs for your own audits." },
  { icon: Globe, title: "White-Label Option", description: "Custom branding, domain, and customer-facing tracking pages with your logo and colours." },
  { icon: Users, title: "Team Management", description: "Unlimited team seats with granular permissions: dispatchers, managers, drivers, and read-only." },
  { icon: Headphones, title: "24/7 Support", description: "Dedicated account manager, priority support queue, and your target uptime SLA." },
];

// DEMO_CONTENT: sample terms. Publish only what you can support.
const ENTERPRISE_STATS = [
  { value: "Unlimited", label: "Depots" },
  { value: "24/7", label: "Support" },
  { value: "1 hour", label: "Target response" },
  { value: "SAML", label: "Single sign-on" },
];

export default function EnterprisePage() {
  return (
    <SiteShell>
      <div style={{ paddingTop: "clamp(5rem, 10vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }} className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          {/* Hero */}
          <div className="text-center mb-16">
            <Badge variant="blue" className="inline-flex mb-4">
              Enterprise
            </Badge>
            <h1
              className="font-bold text-balance text-[var(--text-primary)] mb-5"
              style={{ fontSize: "var(--fs-5xl)" }}
            >
              Fleet intelligence at{" "}
              <span className="text-[var(--accent-text)]">scale</span>
            </h1>
            <p
              className="text-[var(--text-secondary)] max-w-2xl mx-auto text-pretty"
              style={{ fontSize: "var(--fs-lg)" }}
            >
              Purpose-built for large logistics operations, 3PLs, and
              multi-depot fleets. Get dedicated support, advanced security,
              and custom integrations.
            </p>
            <div className="flex flex-wrap gap-3 justify-center mt-8">
              <Button size="lg" asChild>
                <Link href="/register/">
                  Contact sales
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button variant="secondary" size="lg" asChild>
                <Link href="/pricing/">View pricing</Link>
              </Button>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-px border border-[var(--border-subtle)] rounded-xl overflow-hidden bg-[var(--border-subtle)] mb-16">
            {ENTERPRISE_STATS.map((stat) => (
              <div
                key={stat.label}
                className="flex flex-col items-center justify-center gap-1 bg-[var(--bg-surface)] px-6 py-8"
              >
                <span className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-3xl)" }}>
                  {stat.value}
                </span>
                <span className="text-xs text-[var(--text-tertiary)] text-center">{stat.label}</span>
              </div>
            ))}
          </div>

          {/* Feature blocks */}
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-16">
            {ENTERPRISE_FEATURES.map((feat) => (
              <div
                key={feat.title}
                className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6"
              >
                <div className="size-10 rounded-lg bg-[var(--accent-subtle)] flex items-center justify-center mb-4">
                  <feat.icon className="size-5 text-[var(--accent-text)]" aria-hidden="true" />
                </div>
                <h3 className="font-semibold text-[var(--text-primary)] mb-2">{feat.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{feat.description}</p>
              </div>
            ))}
          </div>

          {/* Enterprise checklist */}
          <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-8 mb-16">
            <h2 className="font-bold text-[var(--text-primary)] mb-6" style={{ fontSize: "var(--fs-2xl)" }}>
              What&apos;s included with Enterprise
            </h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {[
                "Unlimited vehicles and drivers",
                "Multi-depot fleet management",
                "SAML 2.0 SSO integration",
                "Custom SLA reporting",
                "Dedicated account manager",
                "ERP & WMS integrations",
                "White-label customer tracking",
                "24/7 phone and email support",
                "Target uptime SLA to match your agreement",
                "Audit log exports for your own reviews",
              ].map((item) => (
                <div key={item} className="flex items-center gap-2.5">
                  <Check className="size-4 text-[var(--stock-healthy)] flex-shrink-0" aria-hidden="true" />
                  <span className="text-sm text-[var(--text-secondary)]">{item}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
