"use client";

import React from "react";
import { Check, X } from "lucide-react";
import { COMPARISON_FEATURES } from "./pricing-data";

/* The data keys (`starter` / `pro` / `enterprise`) are the column-cell
 * fields on each comparison row in pricing-data.ts. They're tier slugs,
 * not display labels. The `label` is what users see in the table header.
 * We keep the slugs so the data shape stays stable across kits even when
 * the displayed tier names differ (Community / Organiser / Pro League
 * for Rift). */
const TIERS = [
  { key: "starter" as const,    label: "Community" },
  { key: "pro" as const,        label: "Organiser", accent: true },
  { key: "enterprise" as const, label: "Pro League" },
];

function ComparisonCell({ value }: { value: boolean | string }) {
  if (value === true) return <Check className="h-4 w-4 text-severity-success" aria-label="Included" />;
  if (value === false) return <X className="h-4 w-4 text-(--text-tertiary)/60" aria-label="Not included" />;
  return <span className="text-sm text-foreground/80">{value}</span>;
}

export function PricingComparisonTable() {
  return (
    <section className="relative px-6 py-20">
      <div className="mx-auto max-w-5xl">
        <div className="mb-12 text-center animate-enter">
          <h2 className="mb-3 font-display text-3xl font-semibold tracking-tight md:text-4xl">Compare every feature</h2>
          <p className="text-muted-foreground">From bracket formats to white-label streaming, line-by-line, by tier.</p>
        </div>

        {/* Desktop: matrix table. The 640px min-width works because the parent
            has horizontal padding and the viewport is wide enough at md+. */}
        <div className="hidden md:block overflow-x-auto rounded-2xl border border-(--glass-8) bg-(--bg-surface) animate-enter">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-(--glass-8)">
                <th className="px-6 py-4 text-left text-sm font-medium text-muted-foreground">Features</th>
                <th className="px-6 py-4 text-center text-sm font-semibold">Community</th>
                <th className="px-6 py-4 text-center text-sm font-semibold text-(--brand-accent-text)">Organiser</th>
                <th className="px-6 py-4 text-center text-sm font-semibold">Pro League</th>
              </tr>
            </thead>
            <tbody>
              {COMPARISON_FEATURES.map((group) => (
                <React.Fragment key={group.category}>
                  <tr>
                    <td colSpan={4} className="px-6 py-3 text-xs font-semibold uppercase tracking-widest text-muted-foreground bg-(--glass-2)">
                      {group.category}
                    </td>
                  </tr>
                  {group.features.map((feature) => (
                    <tr key={feature.name} className="border-t border-(--glass-5) hover:bg-(--glass-2) transition-colors">
                      <td className="px-6 py-3 text-sm text-foreground/80">{feature.name}</td>
                      <td className="px-6 py-3 text-center"><ComparisonCell value={feature.starter} /></td>
                      <td className="px-6 py-3 text-center"><ComparisonCell value={feature.pro} /></td>
                      <td className="px-6 py-3 text-center"><ComparisonCell value={feature.enterprise} /></td>
                    </tr>
                  ))}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile: stacked tier cards. A horizontal-scroll table at 375px viewport
            renders truncated column headers ("uests", "uality") which reads as
            broken UI; rebuilding as one card per tier keeps every value at full
            width and lets the user evaluate one tier at a time. */}
        <div className="md:hidden flex flex-col gap-4 animate-enter">
          {TIERS.map((tier) => (
            <div
              key={tier.key}
              className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) overflow-hidden"
            >
              <div
                className={`px-5 py-4 border-b border-(--glass-8) ${
                  tier.accent ? "bg-(--glass-5)" : ""
                }`}
              >
                <h3 className={`text-base font-semibold ${tier.accent ? "text-(--brand-accent-text)" : ""}`}>
                  {tier.label}
                </h3>
              </div>
              <div className="divide-y divide-(--glass-5)">
                {COMPARISON_FEATURES.map((group) => (
                  <div key={`${tier.key}-${group.category}`}>
                    <p className="px-5 py-2.5 bg-(--glass-2) text-xs font-semibold uppercase tracking-widest text-muted-foreground">
                      {group.category}
                    </p>
                    {group.features.map((feature) => (
                      <div
                        key={`${tier.key}-${feature.name}`}
                        className="flex items-center justify-between gap-4 px-5 py-3 text-sm"
                      >
                        <span className="text-foreground/80">{feature.name}</span>
                        <span className="shrink-0 text-right">
                          <ComparisonCell value={feature[tier.key]} />
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
