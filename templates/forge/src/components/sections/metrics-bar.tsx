/* DEMO_CONTENT */
/* Adaptive entry animations via <RevealOnScroll>: desktop gets Motion
   whileInView for scroll-triggered reveals, mobile / reduced-motion keep
   the CSS `animate-fade-up` utility with staggered `animationDelay`.
   NumberTicker, TextScramble, and RevealOnScroll each carry their own
   "use client" boundary, so this file stays a Server Component. */

import { NumberTicker } from "@/components/ui/number-ticker";
import { TextScramble } from "@/components/ui/text-scramble";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

/* DEMO_CONTENT - illustrative platform metrics. Replace with real,
 * verifiable figures or remove this section before shipping. */
const METRICS = [
  { value: 12_400_000, suffix: "", label: "API requests / month", decimals: 0 },
  { value: 99.97, suffix: "%", label: "Uptime - last 90 days", decimals: 2 },
  { value: 14_200, suffix: "+", label: "Active developers", decimals: 0 },
  { value: 18, suffix: "", label: "Edge regions", decimals: 0 },
] as const;

export function MetricsBar() {
  return (
    <section className="section-offscreen border-y border-[var(--border-primary)] bg-[var(--bg-surface)]">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
          {METRICS.map((m, i) => (
            <RevealOnScroll
              key={m.label}
              variant="fade-up"
              delayMs={100 + i * 70}
              className="text-center"
            >
              <dt className="text-xs font-medium uppercase tracking-[0.15em] text-[var(--text-tertiary)]">
                <TextScramble charset="hex">{m.label}</TextScramble>
              </dt>
              <dd className="mt-2 text-3xl font-bold text-[var(--text-primary)] sm:text-4xl">
                <NumberTicker value={m.value} suffix={m.suffix} decimals={m.decimals} duration={2.2} />
              </dd>
            </RevealOnScroll>
          ))}
        </dl>
      </div>
    </section>
  );
}
