/* Server Component — composes only Server-safe markup and imported client
   boundaries (`<RevealOnScroll>`, `<CardHighlighter>`, `<SpotlightCard>`,
   `<BorderGlow>`). Keeping this a Server Component avoids shipping the
   `FEATURES` data and map() loop to the client. The wrapped client
   components carry their own `"use client"` directives so the client-side
   hover/animation work crosses the boundary correctly. */

import {
  Navigation,
  Navigation2,
  Warehouse,
  Users,
  BarChart3,
  Bell,
} from "lucide-react";
import { CardHighlighter } from "@/components/ui/card-highlighter";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { BorderGlow } from "@/components/ui/border-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { FEATURES } from "@/lib/site";

const ICONS = {
  Navigation,
  Navigation2,
  Warehouse,
  Users,
  BarChart3,
  Bell,
} as const;

export function Features() {
  return (
    <section
      id="features"
      className="cv-auto px-4 sm:px-6 lg:px-8 bg-[var(--bg-base)]"
      style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      aria-labelledby="features-heading"
    >
      <div className="mx-auto max-w-7xl">
        {/* Heading */}
        <RevealOnScroll variant="fade-up" className="text-center mb-16 max-w-2xl mx-auto">
          <p className="text-xs font-semibold uppercase tracking-widest text-[var(--accent-text)] mb-3">
            Platform capabilities
          </p>
          <h2
            id="features-heading"
            className="mb-4 text-balance font-bold leading-[1.05] tracking-[-0.025em] text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-4xl)", fontFamily: "var(--font-display)" }}
          >
            Everything your fleet needs
          </h2>
          <p
            className="text-[var(--text-secondary)] text-pretty"
            style={{ fontSize: "var(--fs-lg)" }}
          >
            From live GPS positions to warehouse stock levels, one platform
            replaces five tools.
          </p>
        </RevealOnScroll>

        {/* Grid */}
        <CardHighlighter>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat, i) => {
              const Icon = ICONS[feat.icon as keyof typeof ICONS];
              return (
                <RevealOnScroll
                  key={feat.id}
                  variant="scale-in"
                  delayMs={100 + i * 70}
                >
                  <BorderGlow glowColor="var(--accent)" borderRadius="0.75rem">
                    <SpotlightCard
                      spotlightColor="var(--accent-subtle)"
                      className="card-highlighter-item group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 hover:border-[var(--border-default)] transition-all duration-300 hover:shadow-[0_4px_20px_var(--accent-glow)] h-full"
                    >
                      <div className="mb-4 flex size-11 items-center justify-center rounded-lg bg-[var(--accent-subtle)] group-hover:bg-[var(--accent)] transition-colors duration-300">
                        {Icon && (
                          <Icon
                            className="size-5 text-[var(--accent-text)] group-hover:text-[var(--accent-foreground)] transition-colors duration-300"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <h3
                        className="font-semibold text-[var(--text-primary)] mb-2"
                        style={{ fontSize: "var(--fs-base)" }}
                      >
                        {feat.title}
                      </h3>
                      <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                        {feat.description}
                      </p>
                    </SpotlightCard>
                  </BorderGlow>
                </RevealOnScroll>
              );
            })}
          </div>
        </CardHighlighter>
      </div>
    </section>
  );
}
