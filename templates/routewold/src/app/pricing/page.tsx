import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { PricingSelector } from "./pricing-selector";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple, transparent pricing for fleets of every size. Choose per-vehicle or per-order billing.",
};

export default function PricingPage() {
  return (
    <SiteShell>
      <div className="px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <Badge variant="blue" className="mb-4 inline-flex">
              Transparent pricing
            </Badge>
            <h1
              className="mb-4 text-balance font-bold text-[var(--text-primary)]"
              style={{ fontSize: "var(--fs-5xl)" }}
            >
              Simple, fleet-sized pricing
            </h1>
            <p
              className="mx-auto max-w-xl text-pretty text-[var(--text-secondary)]"
              style={{ fontSize: "var(--fs-lg)" }}
            >
              Two billing models: per vehicle or per order. Start free, scale as you grow,
              no lock-in.
            </p>
          </div>

          <PricingSelector />

          <div className="mt-16 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8">
            <h2
              className="mb-6 text-center font-bold text-[var(--text-primary)]"
              style={{ fontSize: "var(--fs-2xl)" }}
            >
              Frequently asked questions
            </h2>
            <div className="grid gap-6 md:grid-cols-2">
              {[
                {
                  q: "How is a 'vehicle' counted?",
                  a: "Any GPS-tracked unit in your fleet (vans, trucks, bikes, even trailers) counts as one vehicle.",
                },
                {
                  q: "When should I choose per-order pricing?",
                  a: "If orders drive your costs more than vehicles do, per-order is usually cheaper. That suits marketplace operators, seasonal peaks, and gig-economy fleets.",
                },
                {
                  q: "Can I switch between pricing models?",
                  a: "Yes, switch per-vehicle ↔ per-order at any time. Changes take effect at the start of the next billing cycle.",
                },
                {
                  q: "Is there a free trial for paid plans?",
                  a: "Yes, the Growth and Scale tiers include a 14-day free trial. No credit card required.",
                },
              ].map(({ q, a }) => (
                <div key={q}>
                  <h3 className="mb-1.5 text-sm font-semibold text-[var(--text-primary)]">
                    {q}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)]">{a}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
