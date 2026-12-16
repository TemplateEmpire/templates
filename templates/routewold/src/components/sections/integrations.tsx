/* Server Component — composes only Server-safe markup and the imported
   `<RevealOnScroll>` client boundary. Keeping this a Server Component avoids
   shipping `INTEGRATIONS` data and the map() loop to the client. The
   `<RevealOnScroll>` wrapper carries its own `"use client"` directive so the
   client-side animation work crosses the boundary correctly. */

import { INTEGRATIONS } from "@/lib/site";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

export function Integrations() {
  return (
    <section
      id="integrations"
      className="cv-auto px-4 sm:px-6 lg:px-8"
      style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      aria-labelledby="integrations-heading"
    >
      <div className="mx-auto max-w-5xl">
        <RevealOnScroll variant="fade-up" className="text-center mb-12">
          <p
            id="integrations-heading"
            className="text-sm text-[var(--text-tertiary)] font-medium"
          >
            Integrates with your existing stack
          </p>
        </RevealOnScroll>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {INTEGRATIONS.map((int, i) => (
            <RevealOnScroll
              key={int.id}
              variant="fade-up"
              delayMs={100 + i * 70}
              className="group flex flex-col items-center justify-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-5 hover:border-[var(--border-default)] transition-all duration-250"
            >
              <span className="font-semibold text-sm text-[var(--text-secondary)] group-hover:text-[var(--text-primary)] transition-colors">
                {int.name}
              </span>
              <span className="text-xs text-[var(--text-tertiary)]">
                {int.category}
              </span>
            </RevealOnScroll>
          ))}
        </div>

        <RevealOnScroll
          variant="fade-up"
          delayMs={100 + INTEGRATIONS.length * 70}
          className="text-center mt-8"
        >
          <p className="text-sm text-[var(--text-tertiary)]">
            Plus REST API and webhooks for custom integrations.
          </p>
        </RevealOnScroll>
      </div>
    </section>
  );
}
