/* Server Component — composes the client <RevealOnScroll> wrapper for
   adaptive scroll-triggered entrance animations without itself needing
   client state. Desktop gets motion.div whileInView; mobile keeps CSS
   `animate-*` utilities to preserve Lighthouse mobile Perf ≥ 90.
   useMotionSafe gating is unneeded because the global
   `prefers-reduced-motion: reduce` rule in globals.css zeroes the CSS
   keyframe duration, and <RevealOnScroll>'s desktop branch uses motion's
   useReducedMotion() short-circuit. */

import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

/* DEMO_CONTENT: facts about the sample product. If you swap in results, such as
 * savings or customer numbers, use figures that you can prove. */
const STATS = [
  { value: "Real time", label: "Spend visibility" },
  { value: "Per card", label: "Limits and controls" },
  { value: "Two-way", label: "Accounting sync" },
  { value: "Multi-currency", label: "Ledgers and reporting" },
];

export function RoiStatsSection() {
  return (
    <section className="border-b border-border bg-card/30 py-12">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
          {STATS.map((stat, i) => (
            <RevealOnScroll
              key={stat.label}
              variant="fade-up"
              delayMs={i * 100}
              className="text-center"
            >
              <div className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                {stat.value}
              </div>
              <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{stat.label}</p>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
