"use client";

import { Users, FlaskConical, TrendingUp } from "lucide-react";
import { CardHighlighter } from "@/components/ui/card-highlighter";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { BorderGlow } from "@/components/ui/border-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { FeatureViz, type VizKind } from "@/components/sections/feature-viz";

/*
 * Pillars.
 *
 * Replaces the six-card GSAP pin-stack with three strategic pillars cut on
 * the operator's job-to-be-done axis (who you reach / what you send / what
 * you prove) — deliberately NOT the chronological Build → Test → Prove axis,
 * which belongs to the merged operator-console section below; cutting on the
 * same axis would recreate the TOC redundancy this redesign removes.
 *
 * Static 3-up grid with a RevealOnScroll fade-up stagger (no ScrollTrigger
 * pin) — a real perf consolidation vs the prior pinned stack. Each card
 * carries a small product-mock thumbnail (FeatureViz) for a distinctive,
 * non-generic look; the thumbnail is decorative (aria-hidden) and the
 * promise + caption carry the meaning.
 *
 * DEMO_CONTENT — pillar copy describes capabilities the kit demonstrates as
 * UI patterns (audience clustering, A/B + automation, attribution). Replace
 * with copy that reflects what your product actually does before publishing.
 */

const PILLARS: ReadonlyArray<{
  icon: typeof Users;
  name: string;
  promise: string;
  viz: VizKind;
  caption: string;
}> = [
  {
    icon: Users,
    name: "Know every contact",
    promise:
      "One audience console clusters every contact by lifecycle stage: the cohort you need is always one query away.",
    viz: "audience-cluster",
    caption:
      "List health built in: SPF, DKIM and DMARC checks at send-time, with auto-classified bounces feeding suppression.",
  },
  {
    icon: FlaskConical,
    name: "Ship the right message",
    promise:
      "Compose, A/B and automate from one canvas. Every variant tested to confidence before it sends.",
    viz: "ab-paired",
    caption:
      "Visual automation flows route contacts through onboarding, win-back and post-purchase journeys.",
  },
  {
    icon: TrendingUp,
    name: "Prove the revenue",
    promise:
      "Multi-touch attribution from first click to converted cart. Every campaign measured in revenue, not opens.",
    viz: "attribution-stacked",
    caption:
      "A channel-by-channel breakdown you can take to the board, not just the dashboard.",
  },
];

export function Pillars() {
  return (
    <section
      className="cv-auto relative bg-(--muted)/30"
      aria-labelledby="pillars-heading"
      style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
    >
      {/* Coral radial glow — same token as the hero so the colour matches */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: "radial-gradient(ellipse 70% 50% at 50% 25%, var(--glow-strong), transparent)",
          zIndex: 0,
        }}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 relative" style={{ zIndex: 1 }}>
        <RevealOnScroll variant="fade-up" className="max-w-2xl mb-12 lg:mb-14">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-(--primary) mb-4">
            Why teams switch
          </p>
          <h2
            id="pillars-heading"
            className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-(--fg) tracking-tight text-balance"
          >
            Three jobs. One console.
          </h2>
        </RevealOnScroll>

        <CardHighlighter className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {PILLARS.map((p, i) => (
            <RevealOnScroll key={p.name} variant="fade-up" delayMs={i * 100} className="h-full">
              <BorderGlow glowColor="var(--glow-border)" borderRadius="1rem">
                <SpotlightCard
                  spotlightColor="var(--glow-spotlight)"
                  className="card-highlighter-item group h-full rounded-2xl bg-(--card) border border-(--border) card-shadow-premium transition-shadow duration-300 hover:shadow-[0_8px_32px_-12px_var(--glow-halo-soft)]"
                >
                  <div className="flex h-full flex-col p-7">
                    <div className="w-14 h-14 shrink-0 rounded-xl bg-(--accent) flex items-center justify-center group-hover:bg-(--primary) transition-colors duration-500 shadow-inner mb-5">
                      <p.icon
                        size={24}
                        className="text-(--accent-fg) group-hover:text-(--primary-fg) transition-colors duration-500"
                        strokeWidth={1.6}
                      />
                    </div>
                    <h3 className="text-xl sm:text-2xl font-bold text-(--fg) mb-2.5 font-display tracking-tight">
                      {p.name}
                    </h3>
                    <p className="text-base text-(--muted-fg) leading-relaxed text-pretty mb-6">
                      {p.promise}
                    </p>
                    {/* Decorative product-mock thumbnail; descriptive text carries the meaning. */}
                    <div className="mt-auto flex justify-center" aria-hidden="true">
                      <FeatureViz kind={p.viz} />
                    </div>
                    <p className="mt-5 text-sm leading-relaxed text-pretty text-(--muted-fg)/80">
                      {p.caption}
                    </p>
                  </div>
                </SpotlightCard>
              </BorderGlow>
            </RevealOnScroll>
          ))}
        </CardHighlighter>
      </div>
    </section>
  );
}
