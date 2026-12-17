import type { Metadata } from "next";
import Link from "next/link";
import { Check, ArrowRight, HelpCircle } from "lucide-react";
import SiteShell from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { PricingCards } from "@/components/sections/pricing-cards";
import { PRICING_TIERS } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple, transparent pricing for solo agents, growing teams, and brokerages. Start with a 14-day free trial.",
};

const COMPARISON_FEATURES = [
  { label: "Active listings", agent: "10", pro: "50", brokerage: "Unlimited" },
  { label: "CRM contacts", agent: "200", pro: "Unlimited", brokerage: "Unlimited" },
  { label: "Team members", agent: "1", pro: "5", brokerage: "25" },
  { label: "Showing scheduler", agent: true, pro: true, brokerage: true },
  { label: "Mobile property pages", agent: true, pro: true, brokerage: true },
  { label: "Map view", agent: false, pro: true, brokerage: true },
  { label: "White-label branding", agent: false, pro: true, brokerage: true },
  { label: "MLS auto-sync", agent: false, pro: true, brokerage: true },
  { label: "Automated follow-up", agent: false, pro: true, brokerage: true },
  { label: "Custom domain", agent: false, pro: false, brokerage: true },
  { label: "Listing portal sync", agent: false, pro: false, brokerage: true },
  { label: "Broker dashboard", agent: false, pro: false, brokerage: true },
  { label: "Advanced analytics", agent: false, pro: false, brokerage: true },
  { label: "API access", agent: false, pro: false, brokerage: true },
  { label: "SSO / SAML", agent: false, pro: false, brokerage: true },
  { label: "Dedicated account manager", agent: false, pro: false, brokerage: true },
];

function FeatureCell({ value }: { value: string | boolean }) {
  if (value === true) {
    return (
      <td className="py-3 px-4 text-center">
        <Check
          size={16}
          className="mx-auto"
          style={{ color: "var(--status-active-text)" }}
          aria-label="Included"
        />
      </td>
    );
  }
  if (value === false) {
    return (
      <td className="py-3 px-4 text-center">
        <span className="text-xs" style={{ color: "var(--text-tertiary)" }} aria-label="Not included">
          -
        </span>
      </td>
    );
  }
  return (
    <td className="py-3 px-4 text-center text-xs font-medium" style={{ color: "var(--text-secondary)" }}>
      {value}
    </td>
  );
}

const FAQ = [
  {
    q: "Can I change my plan later?",
    a: "Yes, you can upgrade, downgrade, or cancel at any time. Changes take effect at the next billing cycle.",
  },
  {
    q: "What happens when I reach my listing limit?",
    a: "You'll be prompted to upgrade. Existing listings stay live; you just can't add new ones until you upgrade or archive some.",
  },
  {
    q: "Is MLS integration available on all plans?",
    a: "MLS auto-sync is a Professional and Brokerage feature. On the Agent plan, you can manually add listings.",
  },
  {
    q: "Do you offer annual billing?",
    a: "Yes, pay annually and save 20%. Contact us to set up annual billing for any plan.",
  },
];

export default function PricingPage() {
  return (
    <SiteShell>
      <div>
        {/* Header */}
        <section
          className="pt-20 pb-16 px-4 text-center border-b"
          style={{ borderColor: "var(--scrim-white-06)" }}
        >
          <div className="mx-auto max-w-2xl">
            <p
              className="text-sm font-semibold tracking-widest uppercase mb-4"
              style={{ color: "var(--brand-accent-text)" }}
            >
              Simple pricing
            </p>
            <h1
              className="font-display text-(length:--step-5) font-bold tracking-tight mb-4"
              style={{ color: "var(--text-primary)" }}
            >
              Plans for every team size
            </h1>
            <p className="text-(length:--step-1)" style={{ color: "var(--text-secondary)" }}>
              Start free for 14 days. No credit card required. Cancel or change plans anytime.
            </p>
          </div>
        </section>

        {/* Pricing cards */}
        <section className="py-16 sm:py-20 px-4" aria-labelledby="plans-heading">
          <h2 id="plans-heading" className="sr-only">Pricing plans</h2>
          <PricingCards variant="full" />
        </section>

        {/* Comparison table */}
        <section className="py-16 px-4 border-t" style={{ borderColor: "var(--scrim-white-06)" }} aria-labelledby="comparison-heading">
          <div className="mx-auto max-w-4xl">
            <h2
              id="comparison-heading"
              className="font-display text-2xl font-bold mb-8 text-center"
              style={{ color: "var(--text-primary)" }}
            >
              Full feature comparison
            </h2>
            <div
              className="rounded-2xl border overflow-hidden"
              style={{ borderColor: "var(--scrim-white-08)" }}
            >
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ background: "var(--bg-elevated)" }}>
                    <th className="py-4 px-4 text-left font-semibold" style={{ color: "var(--text-secondary)" }}>
                      Feature
                    </th>
                    {PRICING_TIERS.map((t) => (
                      <th key={t.id} className="py-4 px-4 text-center font-semibold" style={{ color: t.highlighted ? "var(--brand-accent-text)" : "var(--text-primary)" }}>
                        {t.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_FEATURES.map((row, i) => (
                    <tr
                      key={row.label}
                      style={{
                        background: i % 2 === 0 ? "var(--bg-surface)" : "var(--bg-elevated)",
                        borderTop: "1px solid var(--scrim-white-05)",
                      }}
                    >
                      <td className="py-3 px-4 text-sm" style={{ color: "var(--text-secondary)" }}>
                        {row.label}
                      </td>
                      <FeatureCell value={row.agent} />
                      <FeatureCell value={row.pro} />
                      <FeatureCell value={row.brokerage} />
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="py-16 px-4 border-t" style={{ borderColor: "var(--scrim-white-06)" }} aria-labelledby="faq-heading">
          <div className="mx-auto max-w-2xl">
            <h2
              id="faq-heading"
              className="font-display text-2xl font-bold mb-10 text-center"
              style={{ color: "var(--text-primary)" }}
            >
              Frequently asked questions
            </h2>
            <div className="space-y-6">
              {FAQ.map((item) => (
                <div key={item.q}>
                  <div className="flex items-start gap-3 mb-2">
                    <HelpCircle size={16} className="mt-0.5 shrink-0" style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
                    <p className="font-semibold text-sm" style={{ color: "var(--text-primary)" }}>
                      {item.q}
                    </p>
                  </div>
                  <p className="text-sm pl-7 leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                    {item.a}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="py-16 px-4 border-t text-center" style={{ borderColor: "var(--scrim-white-06)" }}>
          <div className="mx-auto max-w-lg">
            <h2
              className="font-display text-2xl font-bold mb-4"
              style={{ color: "var(--text-primary)" }}
            >
              Still not sure?
            </h2>
            <p className="text-sm mb-8" style={{ color: "var(--text-secondary)" }}>
              Start your free 14-day trial. No credit card required. Full access to all Professional features.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register/">
                <Button size="lg">
                  Start free trial
                  <ArrowRight size={16} />
                </Button>
              </Link>
              <Link href="/about/">
                <Button size="lg" variant="outline">
                  Talk to sales
                </Button>
              </Link>
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
