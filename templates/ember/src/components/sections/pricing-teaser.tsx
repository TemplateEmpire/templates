"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { Check, ArrowRight, ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarBorder } from "@/components/ui/star-border";

/*
 * Pricing teaser — Ember §06.
 *
 * Three tiers (Starter / Growth / Scale) — aligned with the full
 * /pricing page so the kit ships a single source of truth for tier
 * names and prices. /pricing is the canonical source (full comparison
 * table + FAQ); the teaser mirrors it.
 *
 * Heading + cards reveal via Motion (motion/react) whileInView with stagger
 * — replaces the previous gsap.from(cards, {opacity:0}) which left
 * cards invisible on first paint when ScrollTrigger mis-fired
 * (confirmed in the 2026-05-01 full-page screenshot review).
 *
 * DEMO_CONTENT — tier features and prices are placeholder. Replace
 * before publishing.
 */

interface Tier {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  href: string;
  highlighted: boolean;
}

const TIERS: Tier[] = [
  {
    name: "Starter",
    price: "$0",
    period: "/mo",
    description: "Perfect for solo founders just getting started.",
    features: ["Up to 3 users", "5 projects", "Basic analytics", "Community support"],
    cta: "Start free",
    href: "/register/",
    highlighted: false,
  },
  {
    name: "Growth",
    price: "$59",
    period: "/mo",
    description: "For growing startups that need more power.",
    features: [
      "Unlimited users",
      "Unlimited projects",
      "Advanced analytics",
      "Email support",
      "25 integrations",
    ],
    cta: "Start free",
    href: "/register/",
    highlighted: true,
  },
  {
    name: "Scale",
    price: "$179",
    period: "/mo",
    description: "Enterprise-grade for scaling companies.",
    features: [
      "Everything in Growth",
      "SSO / SAML",
      "Priority support + SLA",
      "100+ integrations",
      "API access",
    ],
    cta: "Talk to sales",
    href: "/contact/",
    highlighted: false,
  },
];

const containerVariants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.08, delayChildren: 0.05 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 32, scale: 0.96 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring" as const, stiffness: 220, damping: 24 },
  },
};

export function PricingTeaser() {
  return (
    <section
      className="cv-auto bg-(--muted)/10"
      style={{
        paddingTop: "clamp(3rem, 6vh, 8rem)",
        paddingBottom: "clamp(3rem, 6vh, 8rem)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.3 }}
          variants={containerVariants}
          className="text-center"
          style={{ marginBottom: "clamp(2rem, 4vh, 4rem)" }}
        >
          <motion.h2
            variants={itemVariants}
            className="font-display font-extrabold text-4xl lg:text-5xl text-(--fg) tracking-tight mb-5 text-balance"
          >
            Simple, transparent pricing
          </motion.h2>
          <motion.p
            variants={itemVariants}
            className="text-lg sm:text-xl text-(--muted-fg) max-w-xl mx-auto font-light"
          >
            Start free. Scale as you grow. No hidden fees.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, amount: 0.15 }}
          variants={containerVariants}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8 mb-12 items-stretch"
        >
          {TIERS.map((tier) => {
            const card = (
              <motion.div
                variants={itemVariants}
                whileHover={{ y: -6, scale: 1.015 }}
                transition={{ type: "spring", stiffness: 300, damping: 22 }}
                className={`relative flex flex-col h-full rounded-2xl border p-7 lg:p-8 ${
                  tier.highlighted
                    ? "border-(--primary) bg-(--card) shadow-[0_0_40px_-10px_var(--glow-halo-soft)] z-10"
                    : "border-(--border) bg-(--card) card-shadow-premium"
                }`}
              >
                {tier.highlighted && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <Badge
                      variant="primary"
                      className="px-3.5 py-1 text-xs font-semibold shadow-lg backdrop-blur-sm uppercase tracking-[0.08em]"
                    >
                      Most popular
                    </Badge>
                  </div>
                )}
                <div className="mb-5">
                  <h3 className="text-base font-bold text-(--fg) font-display mb-2 uppercase tracking-[0.06em]">
                    {tier.name}
                  </h3>
                  <div className="flex items-baseline gap-1.5 mb-3">
                    <span className="text-5xl font-extrabold text-(--fg) font-display tracking-tight tabular-nums">
                      {tier.price}
                    </span>
                    <span className="text-base text-(--muted-fg) font-medium">
                      {tier.period}
                    </span>
                  </div>
                  <p className="text-sm text-(--muted-fg) leading-relaxed">
                    {tier.description}
                  </p>
                </div>
                <ul className="space-y-3 mb-7 flex-1 mt-3">
                  {tier.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-3 text-sm text-(--fg) font-medium leading-relaxed"
                    >
                      <div className="w-5 h-5 mt-0.5 rounded-full bg-severity-success/12 flex items-center justify-center shrink-0">
                        <Check size={11} className="text-severity-success" strokeWidth={3} />
                      </div>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <Button
                  size="lg"
                  variant={tier.highlighted ? "default" : "secondary"}
                  className={`w-full rounded-full h-11 text-sm font-semibold transition-all ${
                    tier.highlighted
                      ? "hover:shadow-[0_0_24px_-4px_var(--glow-halo-strong)]"
                      : ""
                  }`}
                  asChild
                >
                  <Link href={tier.href}>{tier.cta}</Link>
                </Button>
              </motion.div>
            );

            return tier.highlighted ? (
              <StarBorder
                key={tier.name}
                color="var(--glow-border)"
                borderRadius="1rem"
                className="h-full md:scale-[1.04]"
              >
                {card}
              </StarBorder>
            ) : (
              <div key={tier.name} className="h-full">
                {card}
              </div>
            );
          })}
        </motion.div>

        {/* Decision rail — objections (FAQ), full pricing, and docs in one row. */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm"
        >
          <span className="text-(--muted-fg)">Still comparing?</span>
          <Link
            href="#faq"
            className="inline-flex items-center gap-1.5 font-medium text-(--primary) transition-all hover:gap-2.5"
          >
            Read the FAQ
            <ArrowDown size={16} aria-hidden="true" />
          </Link>
          <span aria-hidden="true" className="hidden text-(--border) sm:inline">|</span>
          <Link
            href="/pricing/"
            className="inline-flex items-center gap-1.5 font-medium text-(--fg) transition-colors hover:text-(--primary)"
          >
            View full pricing details
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <span aria-hidden="true" className="hidden text-(--border) sm:inline">|</span>
          <Link
            href="/docs/"
            className="inline-flex items-center gap-1.5 font-medium text-(--muted-fg) transition-colors hover:text-(--fg)"
          >
            Browse the docs
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
