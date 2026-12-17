/* DEMO_CONTENT
 * Pricing preview — room-key / property-listing card aesthetic.
 *
 * Three tiers framed as stays in a portfolio: each card carries a warm
 * gradient header band (the "key card" stripe), a property-tag style
 * badge with the tier's property cap, the price stamp, and the feature
 * list rendered as itinerary checkpoints. The kit's earlier draft used
 * the standard SaaS 3-card with featured-middle elevation; this version
 * keeps the layout structure but restyles the cards to match the kit's
 * travel-magazine identity. Replace prices, limits, and feature lists
 * before publishing.
 *
 * Server Component — renders static markup only; the scroll-triggered
 * entrance animation is isolated inside <RevealOnScroll> (the only client
 * boundary in this subtree), so this file does NOT need `"use client"`.
 */
import Link from "next/link";
import { Check, ArrowRight, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { Stamp } from "@/components/ui/stamp";
import type { CSSProperties } from "react";

interface Plan {
  name: string;
  cap: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  href: string;
  featured?: boolean;
  /** CSS class for the header gradient band — pulls from the postcard palette. */
  headerGradient: "bg-postcard-sunset" | "bg-postcard-dawn" | "bg-postcard-dusk";
  /** Stamp tone */
  stampTone: "accent" | "success" | "info";
}

const PLANS: Plan[] = [
  {
    name: "Host",
    cap: "Up to 5 properties",
    price: "$49",
    period: "/month",
    description: "For sole hosts and small portfolios.",
    features: [
      "All channel integrations",
      "Two-way calendar sync",
      "Unified guest inbox",
      "Reservation timeline",
      "Housekeeping status board",
      "Basic revenue analytics",
      "Email support",
    ],
    cta: "Start free trial",
    href: "/register/",
    headerGradient: "bg-postcard-dawn",
    stampTone: "info",
  },
  {
    name: "Manager",
    cap: "Up to 25 properties",
    price: "$129",
    period: "/month",
    description: "For growing operators with team workflows.",
    features: [
      "Unlimited team seats",
      "Rate parity warnings",
      "Channel commission tracking",
      "Lead-time pricing curves",
      "Length-of-stay rules",
      "Bulk housekeeping reassign",
      "RevPAR / ADR / occupancy reports",
      "Priority email + chat support",
    ],
    cta: "Start free trial",
    href: "/register/",
    featured: true,
    headerGradient: "bg-postcard-sunset",
    stampTone: "accent",
  },
  {
    name: "Enterprise",
    cap: "Unlimited properties",
    price: "Custom",
    period: "",
    description: "For multi-region operators with bespoke SLAs.",
    features: [
      "Everything in Manager",
      "SSO / SAML",
      "Custom property fields",
      "Dedicated onboarding manager",
      "99.9% uptime SLA",
      "API access",
      "Custom contract & billing",
    ],
    cta: "Talk to sales",
    href: "/contact/",
    headerGradient: "bg-postcard-dusk",
    stampTone: "success",
  },
];

export function PricingPreview() {
  return (
    <section
      className="section-offscreen relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
      aria-labelledby="pricing-heading"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.4]} radius={[0.7, 0.5]} intensity={0.12} />
        </div>
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <RevealOnScroll variant="fade-up" className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--brand-accent-text)]">
            The room rates
          </p>
          <h2
            id="pricing-heading"
            className="mb-4 font-display font-normal tracking-tight text-[var(--text-primary)]"
            style={{
              fontSize: "clamp(1.8rem, 3vw + 0.5rem, 3rem)",
              fontFeatureSettings: "'liga' 1, 'dlig' 1",
            }}
          >
            Per-host pricing,{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              not per-booking
            </span>
          </h2>
          <p
            className="text-[var(--text-secondary)] leading-relaxed"
            style={{ fontSize: "clamp(0.95rem, 1vw + 0.5rem, 1.125rem)" }}
          >
            14-day free trial on all plans. No credit card required. No commission on guest payments.
          </p>
        </RevealOnScroll>

        {/* Featured tier lands at `md:scale-105 md:-translate-y-2`. Plain
            `animate-fade-up` (lands at `transform: none`) would clobber
            that resting transform — so the featured card uses an
            opacity-only `animate-fade-in` keyframe instead. The other
            two tiers land at `transform: none` and use the standard
            `animate-fade-up`. Both honour the global reduced-motion
            override in globals.css. */}
        <div className="grid gap-6 md:grid-cols-3 md:items-end">
          {PLANS.map((plan, i) => (
            <div
              key={plan.name}
              className={`${plan.featured ? "animate-fade-in" : "animate-fade-up"} relative flex flex-col overflow-hidden rounded-2xl border bg-[var(--bg-surface)] transition-all duration-300 ${
                plan.featured
                  ? "border-[var(--brand-accent)]/50 shadow-[0_8px_40px_-8px_var(--brand-glow)] md:scale-105 md:-translate-y-2 z-10"
                  : "border-white/8 hover:border-[var(--brand-accent)]/20 hover:-translate-y-1"
              }`}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              {/* Key-card header band — gradient stripe with KeyRound icon.
                  Inner-darkening overlay below is DARK-MODE ONLY (mirrors
                  the cta.tsx pattern from round-4 R-002). In light mode the
                  parity-flipped tier name + cap label read directly against
                  the gradient at full-opacity ink, clearing AA. Round-4 fix
                  for Phase 6 r4 R-002. */}
              <div className={`relative h-24 ${plan.headerGradient}`}>
                <div
                  className="hidden dark:block absolute inset-0"
                  style={{
                    backgroundImage:
                      "linear-gradient(to bottom, transparent 50%, var(--scrim-overlay-mid) 100%)",
                  }}
                  aria-hidden="true"
                />
                {/* Key icon overlay — full-opacity so it parity-flips to dark
                    ink in light mode and stays white in dark mode. */}
                <KeyRound
                  className="absolute top-4 right-4 h-8 w-8 text-white"
                  aria-hidden="true"
                  strokeWidth={1.5}
                />
                {/* Tier label + cap badge */}
                <div className="absolute bottom-3 left-5">
                  <p
                    className="font-display text-2xl font-normal italic text-white"
                    style={{ fontFeatureSettings: "'liga' 1, 'dlig' 1" }}
                  >
                    {plan.name}
                  </p>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-white">
                    {plan.cap}
                  </p>
                </div>

                {/* Featured stamp — top-left overlap */}
                {plan.featured && (
                  <div
                    className="absolute -top-2 -left-2 z-20"
                    style={{ "--stamp-rot": "-8deg" } as CSSProperties}
                  >
                    <Stamp
                      label="Most booked"
                      sub="GUEST CHOICE"
                      variant="rect"
                      tone="accent"
                      rotation={-8}
                    />
                  </div>
                )}
              </div>

              {/* Body */}
              <div className="flex flex-1 flex-col p-6">
                <div className="mb-4">
                  <div className="mb-2 flex items-end gap-1">
                    <span
                      className="font-display font-normal tabular-nums"
                      style={{
                        fontSize: plan.price === "Custom" ? "1.8rem" : "clamp(1.8rem, 3vw, 2.5rem)",
                        color: "var(--text-primary)",
                      }}
                    >
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span className="mb-1.5 text-sm text-[var(--text-secondary)]">{plan.period}</span>
                    )}
                  </div>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {plan.description}
                  </p>
                </div>

                {/* Itinerary-style feature list */}
                <ul className="mb-8 flex flex-1 flex-col gap-2.5">
                  {plan.features.map((feat, fi) => (
                    <li key={feat} className="flex items-start gap-2.5 text-xs text-[var(--text-secondary)]">
                      <div
                        className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full"
                        style={{
                          background: `color-mix(in srgb, var(--severity-${plan.stampTone === "accent" ? "info" : plan.stampTone}) 15%, transparent)`,
                        }}
                        aria-hidden="true"
                      >
                        <Check
                          className="h-2.5 w-2.5"
                          strokeWidth={2.5}
                          style={{
                            color: `var(--severity-${plan.stampTone === "accent" ? "info" : plan.stampTone})`,
                          }}
                        />
                      </div>
                      <span>{feat}</span>
                      {fi === 0 && plan.featured && (
                        <span className="ml-auto rounded-sm bg-[var(--brand-accent)]/15 px-1 text-[8px] font-bold uppercase tracking-wider text-[var(--brand-accent-text)]">
                          NEW
                        </span>
                      )}
                    </li>
                  ))}
                </ul>

                <Button variant={plan.featured ? "default" : "outline"} className="w-full" asChild>
                  <Link href={plan.href}>
                    {plan.cta}
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            href="/pricing/"
            className="text-sm text-[var(--text-secondary)] underline-offset-4 hover:text-[var(--text-primary)] hover:underline transition-colors"
          >
            Compare all features →
          </Link>
        </div>
      </div>
    </section>
  );
}
