/* DEMO_CONTENT
 * ROI stats bar — replace with real metrics before publishing.
 *
 * Entry animations are CSS-driven (`animate-fade-up` with staggered
 * inline `animationDelay`). The count-up effect still relies on
 * IntersectionObserver-driven runtime state inside `useCountUp`, so
 * this section stays a Client Component — but no Motion runtime is
 * pulled into the bundle.
 */
"use client";

import { useCountUp } from "@/hooks/use-count-up";

/* Static stat (no count animation — it's a spec, not a metric) */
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

/* Animated counter stat */
function CountStat({
  end,
  decimals = 0,
  suffix = "",
}: {
  end: number;
  decimals?: number;
  suffix?: string;
}) {
  const { ref, formattedValue } = useCountUp({ end, decimals, suffix, duration: 1800 });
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
    prefix: "",
    label: "tools in one workspace",
    render: () => <CountStat end={8} />,
  },
  {
    prefix: "",
    label: "days free, no card needed",
    render: () => <CountStat end={14} />,
  },
  {
    prefix: "",
    label: "matter stages, intake to close",
    render: () => <CountStat end={5} />,
  },
  {
    prefix: "",
    label: "AES encryption at rest",
    render: () => <StaticValue value="256-bit" />,
  },
];

export function StatsBar() {
  return (
    <section className="relative border-y border-tint/6 py-12 px-6" aria-label="Product statistics">
      <div className="mx-auto max-w-5xl">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          {STATS.map((stat, i) => (
            <div
              key={stat.label}
              className="animate-fade-up text-center"
              style={{ animationDelay: `${i * 80}ms` }}
            >
              {stat.prefix && (
                <div className="mb-1 text-xs text-(--text-tertiary) uppercase tracking-wider">
                  {stat.prefix}
                </div>
              )}
              {stat.render()}
              <div className="mt-1 text-xs text-(--text-secondary)">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
