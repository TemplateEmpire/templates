"use client";

import { useCountUp } from "@/hooks/use-count-up";

/*
 * Stats Strip — Marketing home §04
 *
 * Editorial 4-column strip with ink-900 background and full-bleed rules.
 * Numbers count up on first viewport entry (useCountUp trigger). Static
 * under prefers-reduced-motion (hook handles the branch).
 *
 * DEMO_CONTENT: sample product limits. Replace them with your own.
 */

interface Stat {
  label: string;
  /** Numeric value driving the count-up. */
  value: number;
  /** Superscript unit rendered in accent colour. */
  unit: string;
  note: string;
}

const STATS: Stat[] = [
  { label: "Stops per route", value: 50, unit: "max", note: "with time windows" },
  { label: "Free trial", value: 14, unit: "days", note: "no card needed" },
  { label: "Driver app", value: 2, unit: "OS", note: "iOS and Android" },
  { label: "Dispatch board", value: 1, unit: "view", note: "for every depot" },
];

function StatCell({ stat, delay }: { stat: Stat; delay: number }) {
  const decimals = Number.isInteger(stat.value) ? 0 : 1;
  const { ref, formattedValue } = useCountUp({
    end: stat.value,
    duration: 1100 + delay * 300,
    decimals,
    useLocale: false,
  });

  return (
    <div className="border-r border-[var(--border-subtle)] px-6 py-10 last:border-r-0 sm:px-8 md:py-12">
      <p className="mb-3 font-mono text-xs uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
        {stat.label}
      </p>
      <p
        ref={ref}
        className="font-bold leading-none tracking-[-0.03em] text-[var(--text-primary)]"
        style={{ fontSize: "var(--fs-4xl)", fontFamily: "var(--font-display)" }}
      >
        {formattedValue}
        <sup className="ml-1 align-super text-2xl font-medium text-[var(--accent-text)]">
          {stat.unit}
        </sup>
      </p>
      <p className="mt-2.5 text-sm text-[var(--text-secondary)]">{stat.note}</p>
    </div>
  );
}

export function StatsStrip() {
  return (
    <section
      aria-label="Product limits"
      className="border-y border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-2 md:grid-cols-4">
        {STATS.map((stat, i) => (
          <StatCell key={stat.label} stat={stat} delay={i} />
        ))}
      </div>
    </section>
  );
}
