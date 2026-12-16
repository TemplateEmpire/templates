import type { Metadata } from "next";
import Link from "next/link";
import { Check, ArrowRight, Zap } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { PRICING_TIERS, SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Pricing",
  description: `${SITE.name} pricing: free for small teams, affordable for everyone else.`,
};

const COMPARE_FEATURES = [
  { label: "Unlimited projects", free: true, pro: true, enterprise: true },
  { label: "Kanban & list views", free: true, pro: true, enterprise: true },
  { label: "Timeline / Gantt", free: false, pro: true, enterprise: true },
  { label: "Repository & design-file sync", free: false, pro: true, enterprise: true },
  { label: "Velocity analytics", free: false, pro: true, enterprise: true },
  { label: "Unlimited history", free: false, pro: true, enterprise: true },
  { label: "Custom workflows", free: false, pro: true, enterprise: true },
  { label: "SSO & SCIM", free: false, pro: false, enterprise: true },
  { label: "Audit logs", free: false, pro: false, enterprise: true },
  { label: "Dedicated support", free: false, pro: false, enterprise: true },
] as const;

function CheckIcon({ checked }: { checked: boolean }) {
  if (!checked) {
    return <span className="h-4 w-4 rounded-full border border-[var(--border-strong)] inline-block" />;
  }
  return (
    <span className="h-4 w-4 rounded-full bg-[var(--brand-accent-subtle)] flex items-center justify-center inline-flex">
      <Check size={10} className="text-[var(--brand-accent-text)]" strokeWidth={3} />
    </span>
  );
}

export default function PricingPage() {
  return (
    <SiteShell>
      {/* Header */}
      <section className="bg-[var(--bg-deep)] pt-20 pb-12 text-center">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-accent-solid)]/30 bg-[var(--brand-accent-subtle)] px-3 py-1 text-xs font-medium text-[var(--brand-accent-text)] mb-6">
            <Zap size={10} strokeWidth={3} />
            Simple, honest pricing
          </span>
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight mb-4">
            Free for small teams.<br />Fair for everyone else.
          </h1>
          <p className="text-base text-[var(--text-secondary)] max-w-lg mx-auto">
            No per-project limits. No surprise tier upgrades. Start free and grow your plan as your team grows.
          </p>
        </div>
      </section>

      {/* Pricing cards */}
      <section className="bg-[var(--bg-base)] py-16">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {PRICING_TIERS.map((tier) => (
              <div
                key={tier.name}
                className={`rounded-xl border p-7 flex flex-col gap-5 ${
                  tier.highlighted
                    ? "border-[var(--brand-accent-solid)] bg-[var(--brand-accent-subtle)] shadow-lg shadow-[var(--brand-accent-glow)]"
                    : "border-[var(--border-default)] bg-[var(--bg-surface)]"
                }`}
              >
                {/* Tier header */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <h2 className="text-sm font-semibold text-[var(--text-primary)]">{tier.name}</h2>
                    {tier.highlighted && (
                      <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded bg-[var(--brand-accent-solid)] text-white">
                        Most popular
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--text-secondary)]">{tier.description}</p>
                </div>

                {/* Price */}
                <div>
                  {tier.price !== null ? (
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-[var(--text-primary)]">${tier.price}</span>
                      <span className="text-xs text-[var(--text-tertiary)]">/mo</span>
                    </div>
                  ) : (
                    <span className="text-2xl font-bold text-[var(--text-primary)]">Custom</span>
                  )}
                  <p className="text-[11px] text-[var(--text-tertiary)] mt-0.5">{tier.seats}</p>
                </div>

                {/* CTA */}
                <Button
                  variant={tier.highlighted ? "default" : "secondary"}
                  asChild
                >
                  <Link href="/register/">
                    {tier.cta}
                    {tier.highlighted && <ArrowRight size={14} />}
                  </Link>
                </Button>

                {/* Features */}
                <ul className="flex flex-col gap-2.5 pt-2 border-t border-[var(--border-subtle)]">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs text-[var(--text-secondary)]">
                      <Check size={12} className="shrink-0 mt-0.5 text-[var(--brand-accent-text)]" strokeWidth={3} />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature comparison table */}
      <section className="bg-[var(--bg-deep)] py-16">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-8 text-center">Feature comparison</h2>
          <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
            {/* Table header */}
            <div className="grid grid-cols-4 gap-0 border-b border-[var(--border-default)] bg-[var(--bg-elevated)]">
              <div className="px-4 py-3 text-xs font-semibold text-[var(--text-secondary)]">Feature</div>
              {["Free", "Pro", "Enterprise"].map((tier) => (
                <div key={tier} className="px-4 py-3 text-xs font-semibold text-[var(--text-primary)] text-center">
                  {tier}
                </div>
              ))}
            </div>

            {COMPARE_FEATURES.map((row, i) => (
              <div
                key={row.label}
                className={`grid grid-cols-4 gap-0 ${i % 2 === 0 ? "" : "bg-[var(--bg-elevated)]/30"}`}
              >
                <div className="px-4 py-3 text-xs text-[var(--text-secondary)]">{row.label}</div>
                <div className="px-4 py-3 flex justify-center"><CheckIcon checked={row.free} /></div>
                <div className="px-4 py-3 flex justify-center"><CheckIcon checked={row.pro} /></div>
                <div className="px-4 py-3 flex justify-center"><CheckIcon checked={row.enterprise} /></div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[var(--bg-base)] py-16">
        <div className="mx-auto max-w-2xl px-4 sm:px-6">
          <h2 className="text-xl font-bold text-[var(--text-primary)] mb-8 text-center">Frequently asked questions</h2>
          <dl className="space-y-5">
            {[
              {
                q: "Can I import from Jira?",
                a: "Yes. Orbit has a one-click Jira import. Projects, issues, epics, labels, and assignees all transfer. Setup takes under 5 minutes.",
              },
              {
                q: "What counts as a 'seat'?",
                a: "A seat is any team member who can create, edit, or close issues. Viewers who only read progress don't count.",
              },
              {
                q: "Is there a minimum contract on Enterprise?",
                a: "No. Enterprise is billed annually with a 14-day free trial. Talk to our team for custom multi-year pricing.",
              },
              {
                q: "Do you offer non-profit or education discounts?",
                a: `Yes, 50% off Pro for verified non-profits and educational institutions. Email ${SITE.contact.pricing}.`,
              },
            ].map(({ q, a }) => (
              <div key={q} className="border-b border-[var(--border-subtle)] pb-5">
                <dt className="text-sm font-semibold text-[var(--text-primary)] mb-2">{q}</dt>
                <dd className="text-sm text-[var(--text-secondary)] leading-relaxed">{a}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </SiteShell>
  );
}
