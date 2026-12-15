"use client";

/* DEMO_CONTENT — every figure, name and company descriptor below is
 * fictional placeholder content for the demo build. The metrics ("3× faster",
 * "1 console", "an afternoon") are illustrative, NOT measured outcomes, and the
 * people and companies do not exist. Publishing invented metrics or testimonials
 * is deceptive-advertising risk in most jurisdictions — replace every card with
 * your own substantiated case studies, or remove the section, before publishing. */

import { BorderGlow } from "@/components/ui/border-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { SITE_CONFIG } from "@/config/site";

const CASE_STUDIES = [
  {
    metric: "3×",
    metricLabel: "faster campaign cycles",
    quote: `${SITE_CONFIG.name} took our team from fortnightly sends to shipping a campaign most mornings, same headcount, far less tab-juggling.`,
    name: "Sarah Whitmore",
    role: "VP Growth",
    descriptor: "a seed-stage DTC skincare brand",
    initials: "SW",
  },
  {
    metric: "1",
    metricLabel: "console for email, automation & attribution",
    quote:
      "Email, lifecycle flows and the revenue attribution all read from one view. Our weekly board update went from a spreadsheet scramble to a single screen.",
    name: "Marcus Reid",
    role: "Marketing Lead",
    descriptor: "a B2B analytics start-up",
    initials: "MR",
  },
  {
    metric: "An afternoon",
    metricLabel: "from clone to first campaign",
    quote:
      "We trialled several platforms; the one we could rebrand and wire up in an afternoon won. The token system meant our colours were live before lunch was over.",
    name: "Daniel Park",
    role: "Head of Engineering",
    descriptor: "a fast-growing fintech scale-up",
    initials: "DP",
  },
];

export function TestimonialsSection() {
  return (
    <section
      className="cv-auto bg-(--muted)"
      aria-labelledby="case-studies-heading"
      style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="max-w-2xl mb-12">
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.18em] text-(--primary) mb-4">
            Illustrative results
          </p>
          <h2
            id="case-studies-heading"
            className="font-display font-extrabold text-3xl sm:text-4xl lg:text-5xl text-(--fg) tracking-tight text-balance"
          >
            Teams move faster on one console.
          </h2>
          <p className="mt-4 text-sm text-(--muted-fg)">Sample testimonials. These people and companies are invented.</p>
        </RevealOnScroll>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {CASE_STUDIES.map((c, i) => (
            <BorderGlow key={c.name} borderRadius="0.75rem">
              <RevealOnScroll
                variant="fade-up"
                delayMs={i * 100}
                className="h-full rounded-xl bg-(--card) border border-(--border) p-6 card-shadow flex flex-col"
              >
                <div className="font-display font-extrabold tabular-nums text-5xl lg:text-6xl text-(--primary) leading-none">
                  {c.metric}
                </div>
                <p className="mt-2.5 text-sm text-(--muted-fg)">{c.metricLabel}</p>

                <blockquote className="mt-5 flex-1 text-sm sm:text-base text-(--fg) leading-relaxed">
                  <span className="text-2xl text-(--primary) font-display leading-none mr-1 align-top">
                    &ldquo;
                  </span>
                  {c.quote}
                </blockquote>

                <div className="mt-6 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-(--primary) flex items-center justify-center text-(--primary-fg) text-sm font-bold shrink-0">
                    {c.initials}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-(--fg)">{c.name}</p>
                    <p className="text-xs text-(--muted-fg)">
                      {c.role} · {c.descriptor}
                    </p>
                  </div>
                </div>
              </RevealOnScroll>
            </BorderGlow>
          ))}
        </div>
      </div>
    </section>
  );
}
