'use client';

/* DEMO_CONTENT
 * Pricing preview for Rift Gaming/Esports kit. Three tiers per Rift
 * spec: Community (free, capped), Organiser ($49/mo, mid), Pro League
 * ($199/mo, white-label). The full pricing page (`/pricing/`) carries
 * the comparison table; this preview is for the marketing home page.
 *
 * Animation: <RevealOnScroll> adaptive entry. Canary experiment Phase 2:
 * desktop gets MotionDiv whileInView, mobile keeps CSS `animate-*`
 * utilities to preserve Lighthouse mobile Perf ≥ 90.
 */
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

type Tier = {
  name: string;
  price: string;
  period: string;
  blurb: string;
  features: readonly string[];
  cta: string;
  href: string;
  recommended?: boolean;
};

const TIERS: readonly Tier[] = [
  {
    name: "Community",
    price: "Free",
    period: "forever",
    blurb: "For local LAN events, scrim leagues, and indie organisers running a handful of brackets a year.",
    features: [
      "Up to 16 players per tournament",
      "1 active tournament at a time",
      "Single-elim brackets",
      "Discord-linked profiles",
      "Public leaderboard",
    ],
    cta: "Start free",
    href: "/register/",
  },
  {
    name: "Organiser",
    price: "$49",
    period: "per month",
    blurb: "For event organisers running repeat tournaments with sponsors, custom branding, and live streams.",
    features: [
      "Up to 256 players per tournament",
      "Unlimited active tournaments",
      "Single & double-elim, round-robin, Swiss",
      "Custom logo + colour theming",
      "Stream embed + viewer counts",
      "Match analytics dashboard",
    ],
    cta: "Start 14-day trial",
    href: "/register/",
    recommended: true,
  },
  {
    name: "Pro League",
    price: "$199",
    period: "per month",
    blurb: "For pro leagues, esports orgs, and circuits running international championships with white-label streaming.",
    features: [
      "Unlimited players + tournaments",
      "All bracket formats + seeding rules",
      "White-label streaming + caster overlays",
      "API access + webhooks",
      "Priority support + dedicated CSM",
      "SSO + role-based permissions",
    ],
    cta: "Talk to sales",
    href: "/contact/",
  },
];

export function PricingPreview() {
  return (
    <section className="page-section relative px-6" style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}>
      <div className="mx-auto max-w-7xl">
        <RevealOnScroll variant="fade-up" as="div" className="mb-12 max-w-2xl text-center md:mx-auto">
          <p className="animate-fade-up mb-4 font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
            Pricing
          </p>
          <h2
            className="animate-fade-up mb-4 font-display font-semibold tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(2rem, 3vw + 0.75rem, 3.25rem)", lineHeight: "1.05", animationDelay: "50ms" }}
          >
            From scrim night to championship final.
          </h2>
          <p
            className="animate-fade-up text-(--text-secondary) leading-relaxed"
            style={{ animationDelay: "120ms" }}
          >
            Three tiers, each tuned to a different scale of operation. Free forever for community
            organisers, full-platform trial for the rest.
          </p>
        </RevealOnScroll>

        <div className="grid gap-5 md:grid-cols-3 lg:gap-6">
          {TIERS.map((tier, i) => {
            const recommended = tier.recommended === true;
            return (
              <RevealOnScroll
                key={tier.name}
                variant="fade-up"
                delayMs={180 + i * 80}
              >
                <article
                  className={`relative flex h-full flex-col rounded-2xl border bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-7 ${
                    recommended
                      ? "border-(--brand-accent)/40 shadow-[0_0_50px_var(--brand-glow)] md:scale-[1.02]"
                      : "border-(--brand-accent)/12"
                  }`}
                >
                  {recommended && (
                    <span
                      className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full border px-3 py-1 font-display text-[10px] font-semibold uppercase tracking-[0.2em]"
                      style={{
                        backgroundColor: "var(--bg-deep)",
                        borderColor: "color-mix(in oklch, var(--brand-accent) 40%, transparent)",
                        color: "var(--brand-accent)",
                      }}
                    >
                      Most popular
                    </span>
                  )}

                  <h3 className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-(--brand-accent-text)">
                    {tier.name}
                  </h3>

                  <div className="mt-4 mb-5 flex items-baseline gap-2">
                    <span className="font-display text-5xl font-bold tracking-tight text-(--text-primary)">
                      {tier.price}
                    </span>
                    <span className="text-sm text-(--text-tertiary)">{tier.period}</span>
                  </div>

                  <p className="mb-6 text-sm leading-relaxed text-(--text-secondary)">{tier.blurb}</p>

                  <ul className="mb-8 flex flex-1 flex-col gap-2.5 text-sm">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-(--text-secondary)">
                        <Check
                          className="mt-0.5 h-4 w-4 shrink-0 text-(--brand-accent)"
                          aria-hidden="true"
                        />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <Link
                    href={tier.href}
                    className={`mt-auto inline-flex items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-[0.15em] transition-colors ${
                      recommended
                        ? "bg-(--brand-accent) text-(--bg-deep) hover:opacity-90"
                        : "border border-(--brand-accent)/30 text-(--brand-accent-text) hover:bg-(--brand-accent)/10"
                    }`}
                  >
                    {tier.cta}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </article>
              </RevealOnScroll>
            );
          })}
        </div>

        <RevealOnScroll variant="fade-up" delayMs={500} as="div" className="mt-10 text-center">
          <Link
            href="/pricing/"
            className="inline-flex items-center gap-1.5 font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--brand-accent-text) transition-colors hover:text-(--brand-accent)"
          >
            Compare all features
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </RevealOnScroll>
      </div>
    </section>
  );
}
