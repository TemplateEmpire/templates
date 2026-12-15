'use client';

/* DEMO_CONTENT
 * Stats bar for Rift Gaming/Esports kit. Replace numbers with real
 * platform metrics before publishing. Per Rift spec: tournaments
 * run, players, prize pool managed, plus a fourth (countries) for
 * symmetric 4-up grid.
 *
 * Animation: <RevealOnScroll> adaptive entry for the card chrome.
 * The numeric value inside each card additionally counts up on
 * viewport intersection via `useCountUp` (with built-in
 * prefers-reduced-motion bypass — see use-count-up.ts L56-62).
 */
import type { ComponentType, SVGProps } from "react";
import { Trophy, Users, DollarSign, Globe } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { useCountUp } from "@/hooks/use-count-up";

type StatItem = {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  end: number;
  prefix?: string;
  suffix: string;
  /** Use locale formatting (commas) during the count. Default false. */
  useLocale?: boolean;
  label: string;
  sub: string;
};

const STATS: readonly StatItem[] = [
  { icon: Trophy,     end: 5000, suffix: "+",  useLocale: true,  label: "Tournaments run",       sub: "since launch"       },
  { icon: Users,      end: 500,  suffix: "K+",                   label: "Players competing",     sub: "monthly active"     },
  { icon: DollarSign, end: 2,    prefix: "$", suffix: "M+",      label: "Prize pool managed",    sub: "across all events"  },
  { icon: Globe,      end: 80,   suffix: "+",                    label: "Countries represented", sub: "global community"   },
];

function StatCard({
  icon: Icon,
  end,
  prefix,
  suffix,
  useLocale,
  label,
  sub,
}: StatItem) {
  // `useCountUp` honours prefers-reduced-motion internally — no extra
  // bypass needed here. Initial state is `end` for SSR/no-JS correctness,
  // then animates from 0 once the element enters the viewport.
  const count = useCountUp({
    end,
    prefix: prefix ?? "",
    suffix,
    useLocale: useLocale ?? false,
    duration: 1800,
  });

  return (
    <>
      {/* Subtle indigo glow corner accent */}
      <div
        className="pointer-events-none absolute -right-8 -top-8 h-24 w-24 rounded-full bg-(--brand-accent) opacity-[0.08] blur-2xl"
        aria-hidden="true"
      />

      <Icon className="mb-3 h-4 w-4 text-(--brand-accent)" aria-hidden="true" />

      <div
        ref={count.ref}
        className="font-display text-3xl font-bold tracking-tight tabular-nums text-(--text-primary) md:text-4xl"
      >
        {count.formattedValue}
      </div>
      <div className="mt-1 font-display text-[11px] font-semibold uppercase tracking-[0.18em] text-(--text-secondary)">
        {label}
      </div>
      <div className="mt-1 text-xs text-(--text-tertiary)">{sub}</div>
    </>
  );
}

export function StatsBar() {
  return (
    <section className="page-section relative px-6" style={{ paddingTop: "clamp(3rem, 6vh, 6rem)", paddingBottom: "clamp(3rem, 6vh, 6rem)" }}>
      <div className="mx-auto max-w-7xl">
        <RevealOnScroll variant="fade-up" as="div">
          <p className="mb-10 text-center font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--text-tertiary)">
            Powering competitive gaming worldwide
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {STATS.map((stat, i) => (
            <RevealOnScroll
              key={stat.label}
              variant="fade-up"
              delayMs={100 + i * 80}
              className="relative overflow-hidden rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) px-5 py-6 shadow-[inset_0_1px_0_oklch(1_0_0/0.04)]"
            >
              <StatCard {...stat} />
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
