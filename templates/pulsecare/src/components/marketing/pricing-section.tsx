"use client";

/* "use client" remains because this component holds runtime state for the
   billing-cycle toggle and uses <AnimatePresence> for the price-swap and
   annual-savings badge. Declarative entry blocks use <RevealOnScroll>:
   desktop gets Motion `whileInView`, mobile keeps the CSS `animate-fade-up`
   path so Lighthouse mobile Perf is unaffected. */
import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import { ArrowRight, Check, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { SITE_CONFIG } from "@/config/site";

const SPOTLIGHT = "var(--glow-spotlight)";
const { hipaaEnabled, soc2Enabled } = SITE_CONFIG.compliance;

type BillingCycle = "monthly" | "annual";

interface PricingTier {
  id: string;
  name: string;
  monthlyPrice: number | null;
  annualPrice: number | null;
  capacity: string;
  popular?: boolean;
  popularLabel?: string;
  features: string[];
  cta: string;
  ctaHref: string;
  ctaPrimary: boolean;
}

const TIERS: PricingTier[] = [
  {
    id: "clinic",
    name: "Clinic",
    monthlyPrice: 149,
    annualPrice: 119,
    capacity: "Up to 5 providers",
    features: [
      ...(hipaaEnabled ? ["HIPAA-compliant patient portal"] : ["Patient portal"]),
      "Online appointment scheduling",
      "Secure patient–provider messaging",
      "Basic health metrics dashboard",
      ...(hipaaEnabled ? ["HIPAA BAA included at no extra cost"] : []),
    ],
    cta: "Start free trial",
    ctaHref: "/register",
    ctaPrimary: false,
  },
  {
    id: "hospital",
    name: "Hospital",
    monthlyPrice: 499,
    annualPrice: 399,
    capacity: "Up to 25 providers",
    popular: true,
    popularLabel: "Most Popular",
    features: [
      "Everything in Clinic, plus:",
      "HD telehealth video consultations",
      ...(hipaaEnabled
        ? ["EHR integration: HL7 FHIR R4 compatible"]
        : ["EHR integration"]),
      "Advanced analytics & population health reports",
      "Priority 24/7 clinical support with <1 hr SLA",
    ],
    cta: "Start free trial",
    ctaHref: "/register",
    ctaPrimary: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthlyPrice: null,
    annualPrice: null,
    capacity: "Unlimited providers",
    features: [
      "Everything in Hospital, plus:",
      "Dedicated infrastructure & custom SLA",
      "Custom EHR, device & API integrations",
      ...(soc2Enabled && hipaaEnabled
        ? ["SOC 2 audit logs & HITRUST attestation report"]
        : soc2Enabled
          ? ["SOC 2 audit logs"]
          : hipaaEnabled
            ? ["HITRUST attestation report"]
            : []),
      "Dedicated customer success manager",
    ],
    cta: "Contact sales",
    ctaHref: "/contact",
    ctaPrimary: false,
  },
];

const ALL_PLANS_INCLUDE = [
  ...(hipaaEnabled ? ["HIPAA BAA included"] : []),
  "99.9% uptime SLA",
  "No setup fee",
  "Cancel anytime",
  ...(soc2Enabled ? ["SOC 2 Type II"] : []),
  "Free onboarding",
];

export function PricingSection() {
  const [billing, setBilling] = useState<BillingCycle>("monthly");
  const prefersReduced = !useMotionSafe();
  const isAnnual = billing === "annual";

  return (
    <section
      id="pricing"
      className="section-offscreen relative bg-background overflow-hidden"
      style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}
      aria-labelledby="pricing-heading"
    >
      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 70% 60% at 50% 50%, var(--glow-soft), transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">

        {/* Section header */}
        <RevealOnScroll variant="fade-up" className="mx-auto max-w-2xl text-center mb-12">
          <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-primary">
            Pricing
          </p>
          <h2
            id="pricing-heading"
            className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
            style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
          >
            Transparent pricing for every practice size
          </h2>
          <p className="mt-5 text-lg text-muted-foreground">
            {hipaaEnabled
              ? "No hidden fees. HIPAA BAA included at every tier."
              : "No hidden fees. Transparent pricing at every tier."}
          </p>
        </RevealOnScroll>

        {/* Billing toggle */}
        <RevealOnScroll
          variant="fade-up"
          delayMs={100}
          className="mb-12 flex flex-col items-center gap-3 sm:flex-row sm:justify-center"
        >
          <div
            className="flex items-center rounded-full border border-border bg-card p-1 shadow-sm"
            role="group"
            aria-label="Billing cycle"
          >
            <button
              onClick={() => setBilling("monthly")}
              aria-pressed={billing === "monthly"}
              className={cn(
                "min-h-[44px] rounded-full px-6 text-sm font-medium transition-[background-color,color,box-shadow,transform] duration-200 motion-safe:active:scale-[0.97]",
                billing === "monthly"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Monthly
            </button>
            <button
              onClick={() => setBilling("annual")}
              aria-pressed={billing === "annual"}
              className={cn(
                "min-h-[44px] rounded-full px-6 text-sm font-medium transition-[background-color,color,box-shadow,transform] duration-200 motion-safe:active:scale-[0.97]",
                billing === "annual"
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              Annual
            </button>
          </div>

          <AnimatePresence>
            {isAnnual && (
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, x: 10, scale: 0.9 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={prefersReduced ? { opacity: 0 } : { opacity: 0, x: -10, scale: 0.9 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                <Badge variant="secondary" className="gap-1 px-3 py-1 text-sm font-semibold">
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  Annual billing saves 20%
                </Badge>
              </motion.div>
            )}
          </AnimatePresence>
        </RevealOnScroll>

        {/* Pricing cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 lg:gap-8">
          {TIERS.map((tier, i) => (
            <RevealOnScroll
              key={tier.id}
              variant="fade-up"
              delayMs={i * 100}
              className={cn(
                "relative",
                tier.popular && "md:-mt-4 md:mb-4"
              )}
            >
              {/* Popular badge */}
              {tier.popular && tier.popularLabel && (
                <div className="absolute -top-3.5 left-1/2 z-10 -translate-x-1/2">
                  <Badge className="px-4 py-1 text-xs font-semibold shadow-md">
                    {tier.popularLabel}
                  </Badge>
                </div>
              )}

              <SpotlightCard
                spotlightColor={SPOTLIGHT}
                radius={320}
                className={cn(
                  "flex flex-col rounded-2xl border bg-card p-8 h-full transition-[transform,box-shadow] duration-300",
                  tier.popular
                    ? "border-primary shadow-[0_8px_32px_-8px_var(--glow-shadow)] ring-1 ring-primary/20"
                    : "border-border shadow-sm motion-safe:hover:-translate-y-0.5 motion-safe:hover:shadow-md"
                )}
              >
                {/* Tier header */}
                <div className="mb-6">
                  <h3
                    className="text-xl font-bold text-foreground"
                    style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
                  >
                    {tier.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{tier.capacity}</p>
                </div>

                {/* Price block */}
                <div className="mb-8 min-h-[5rem] flex flex-col justify-center">
                  {tier.monthlyPrice !== null ? (
                    <>
                      <div className="flex items-end gap-1">
                        <span className="text-lg font-semibold text-muted-foreground">$</span>
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.span
                            key={`${tier.id}-${billing}`}
                            initial={prefersReduced ? false : { opacity: 0, y: -14 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 14 }}
                            transition={{ duration: 0.22, ease: "easeOut" }}
                            className="num text-5xl font-extrabold tracking-tight text-foreground"
                            aria-live="polite"
                            aria-atomic="true"
                          >
                            {isAnnual ? tier.annualPrice : tier.monthlyPrice}
                          </motion.span>
                        </AnimatePresence>
                        <span className="mb-1.5 text-sm text-muted-foreground">/mo</span>
                      </div>
                      <p className="mt-1.5 text-xs text-muted-foreground">
                        {isAnnual
                          ? `Billed annually: $${((tier.annualPrice ?? 0) * 12).toLocaleString("en-US")}/yr`
                          : "Billed monthly. No lock-in."}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="text-4xl font-extrabold tracking-tight text-foreground"
                        style={{ fontFamily: "var(--font-display, var(--font-sans))" }}>
                        Custom
                      </p>
                      <p className="mt-1.5 text-xs text-muted-foreground">Volume pricing available</p>
                    </>
                  )}
                </div>

                {/* Features */}
                <ul className="mb-8 flex-1 space-y-3" aria-label={`${tier.name} plan features`}>
                  {tier.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-3 text-sm">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="text-foreground">{feature}</span>
                    </li>
                  ))}
                </ul>

                {/* CTA */}
                <Button
                  variant={tier.ctaPrimary ? "default" : "outline"}
                  size="lg"
                  className={cn(
                    "w-full",
                    tier.ctaPrimary && "shadow-md shadow-primary/20 hover:shadow-lg hover:shadow-primary/25"
                  )}
                  asChild
                >
                  <Link href={tier.ctaHref}>
                    {tier.cta}
                    {tier.id !== "enterprise" && (
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    )}
                  </Link>
                </Button>
              </SpotlightCard>
            </RevealOnScroll>
          ))}
        </div>

        {/* All plans include */}
        <RevealOnScroll
          variant="fade-up"
          delayMs={350}
          className="mt-14 rounded-2xl border border-border bg-card/50 px-6 py-5"
        >
          <p className="mb-4 text-center text-xs font-semibold uppercase tracking-widest text-muted-foreground">
            All plans include
          </p>
          <ul className="flex flex-wrap justify-center gap-x-8 gap-y-3">
            {ALL_PLANS_INCLUDE.map((item) => (
              <li key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                <Check className="h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </RevealOnScroll>

        {/* Full pricing link */}
        <RevealOnScroll
          variant="fade-in"
          delayMs={450}
          className="mt-8 text-center"
        >
          <Link
            href="/pricing/"
            className="group inline-flex items-center gap-1.5 text-sm font-medium text-primary transition-colors hover:text-primary/80"
          >
            See full pricing and feature comparison
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
          </Link>
        </RevealOnScroll>

      </div>
    </section>
  );
}
