/*
 * Services strip.
 *
 * Entry animations use <RevealOnScroll> for adaptive desktop whileInView /
 * mobile CSS keyframe. Per-row stagger preserved via `delayMs`. Server
 * Component — <RevealOnScroll> self-bounds the client tree.
 */

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { SERVICES } from "@/lib/site";

export function ServicesStrip() {
  return (
    <section
      className="py-[var(--spacing-section)] bg-[var(--bg-deep)]"
      aria-labelledby="services-heading"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {/* Header */}
        <div className="mb-16">
          <RevealOnScroll variant="fade-up">
            <span className="text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium uppercase tracking-widest">
              What we do
            </span>
          </RevealOnScroll>
          <RevealOnScroll variant="fade-up" delayMs={100}>
            <h2
              id="services-heading"
              className="mt-3 font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)] max-w-2xl"
              style={{
                fontSize: "var(--fs-3xl)",
                lineHeight: 1.1,
                letterSpacing: "-0.03em",
              }}
            >
              The full spectrum, from strategy to ship
            </h2>
          </RevealOnScroll>
        </div>

        {/* Services list */}
        <div className="flex flex-col" role="list" aria-label="Services offered">
          {SERVICES.map((service, i) => (
            <div role="listitem" key={service.id}>
              <RevealOnScroll variant="fade-up" delayMs={200 + i * 70}>
                <Link
                  href="/services/"
                  className="group flex items-start gap-6 py-8 border-b border-[var(--border-subtle)] hover:border-[var(--accent-border)] transition-colors"
                >
                  <span
                    className="mt-1 shrink-0 font-[family-name:var(--font-display)] font-bold text-[var(--text-tertiary)] text-[length:var(--fs-sm)] group-hover:text-[var(--accent-text)] transition-colors"
                    aria-hidden="true"
                  >
                    {service.number}
                  </span>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] text-[length:var(--fs-lg)] mb-2 group-hover:text-[var(--accent-text)] transition-colors">
                      {service.title}
                    </h3>
                    <p className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] leading-relaxed max-w-xl">
                      {service.description}
                    </p>
                  </div>
                  <div className="shrink-0 flex flex-wrap gap-2 items-center max-w-xs hidden lg:flex">
                    {service.deliverables.map((d) => (
                      <span
                        key={d}
                        className="px-2.5 py-1 rounded bg-[var(--bg-surface)] text-[var(--text-tertiary)] text-[length:var(--fs-xs)] border border-[var(--border-subtle)]"
                      >
                        {d}
                      </span>
                    ))}
                  </div>
                  <ArrowRight
                    size={18}
                    className="shrink-0 mt-1 text-[var(--text-tertiary)] group-hover:text-[var(--accent)] group-hover:translate-x-1 transition-all"
                    aria-hidden="true"
                  />
                </Link>
              </RevealOnScroll>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
