/* DEMO_CONTENT
 * Locale ROI stats bar — replace numbers with real metrics before publishing.
 * Counters animate from 0 on scroll-into-view. With prefers-reduced-motion,
 * `useCountUp` snaps to the target value on the first paint.
 */
"use client";

import { useCountUp } from "@/hooks/use-count-up";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

/* Static stat — no count animation; for spec values like "256-bit" or "99.9%". */
function StaticValue({ value }: { value: string }) {
  return (
    <span
      className="font-display font-normal"
      style={{ fontSize: "clamp(1.6rem, 2.5vw + 0.5rem, 2.25rem)", color: "var(--text-primary)" }}
    >
      {value}
    </span>
  );
}

/* Animated counter — useCountUp auto-bypasses on prefers-reduced-motion. */
function CountStat({
  end,
  decimals = 0,
  suffix = "",
  prefix = "",
}: {
  end: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
}) {
  const { ref, formattedValue } = useCountUp({ end, decimals, suffix, prefix, duration: 1800 });
  return (
    <span
      ref={ref}
      className="font-display font-normal"
      style={{ fontSize: "clamp(1.6rem, 2.5vw + 0.5rem, 2.25rem)", color: "var(--text-primary)" }}
    >
      {formattedValue}
    </span>
  );
}

const STATS: {
  label: string;
  prefix: string;
  render: () => React.ReactNode;
}[] = [
  {
    prefix: "Avg.",
    label: "hours saved per host per day",
    render: () => <CountStat end={3} suffix=" hrs" />,
  },
  {
    prefix: "Up to",
    label: "avg. revenue uplift from channel sync",
    render: () => <CountStat end={22} suffix="%" />,
  },
  {
    prefix: "Last 90 days",
    label: "channel sync uptime",
    render: () => <CountStat end={99.4} decimals={1} suffix="%" />,
  },
  {
    prefix: "Trusted by",
    label: "properties on the platform",
    render: () => <CountStat end={50} suffix="K+" />,
  },
];

export function StatsBar() {
  return (
    <section className="relative border-y border-white/6 py-12 px-6" aria-label="Product statistics">
      <div className="mx-auto max-w-5xl">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {STATS.map((stat, i) => (
            <RevealOnScroll
              key={stat.label}
              variant="fade-up"
              delayMs={i * 80}
              className="text-center"
            >
              {stat.prefix && (
                <div className="mb-1 text-xs text-[var(--text-tertiary)] uppercase tracking-wider">
                  {stat.prefix}
                </div>
              )}
              {stat.render()}
              <div className="mt-1 text-xs text-[var(--text-secondary)]">{stat.label}</div>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Re-export for downstream code or tests that want the static fallback variant. */
export { StaticValue };
