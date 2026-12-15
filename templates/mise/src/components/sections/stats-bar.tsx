/* DEMO_CONTENT
 * Mise ROI stats bar — replace numbers with real metrics before publishing.
 * Counters animate from 0 on scroll-into-view. With prefers-reduced-motion,
 * `useCountUp` snaps to the target value on the first paint.
 */
"use client";

import { MotionDiv } from "@/lib/motion";
import { useMotionSafe } from "@/lib/motion";
import { useCountUp } from "@/hooks/use-count-up";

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
    label: "hours saved per manager per day",
    render: () => <CountStat end={2} suffix=" hrs" />,
  },
  {
    prefix: "Up to",
    label: "fewer no-shows after one season",
    render: () => <CountStat end={18} suffix="%" />,
  },
  {
    prefix: "Up to",
    label: "faster table turns",
    render: () => <CountStat end={12} suffix="%" />,
  },
  {
    prefix: "Trusted by",
    label: "venues on the platform",
    render: () => <CountStat end={8} suffix="K+" />,
  },
];

export function StatsBar() {
  const isMotionSafe = useMotionSafe();

  return (
    <section className="relative border-y border-white/6 py-12 px-6" aria-label="Product statistics">
      <div className="mx-auto max-w-5xl">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {STATS.map((stat, i) => (
            <MotionDiv
              key={stat.label}
              className="text-center"
              initial={isMotionSafe ? { opacity: 0, y: 16 } : undefined}
              whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.5, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
            >
              {stat.prefix && (
                <div className="mb-1 text-xs text-(--text-tertiary) uppercase tracking-wider">
                  {stat.prefix}
                </div>
              )}
              {stat.render()}
              <div className="mt-1 text-xs text-(--text-secondary)">{stat.label}</div>
            </MotionDiv>
          ))}
        </div>
      </div>
    </section>
  );
}

/* Re-export for downstream code or tests that want the static fallback variant. */
export { StaticValue };
