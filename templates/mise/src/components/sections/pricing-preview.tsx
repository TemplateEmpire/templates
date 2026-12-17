/* DEMO_CONTENT
 * Pricing preview — three tiers laid out as a printed menu insert.
 * Drops the standard card-bordered SaaS pattern; tiers sit in a single
 * row with vertical accent rules between them, decorative numerals,
 * and Lora serif throughout.
 *
 * Replace prices, limits, and feature lists before publishing.
 */
"use client";

import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MotionDiv } from "@/lib/motion";
import { useMotionSafe } from "@/lib/motion";
import { AmbientGlow } from "@/components/ui/ambient-glow";

interface Plan {
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  href: string;
  featured: boolean;
}

const PLANS: Plan[] = [
  {
    name: "Starter",
    price: "$39",
    period: "/month",
    description: "For single venues: full-service restaurants, cafés, and bars under sixty covers.",
    features: [
      "1 venue · up to 60 covers per service",
      "Floor plan reservations",
      "Digital menu builder",
      "Kitchen display (1 station)",
      "Inventory & waste log",
      "Basic analytics",
      "Email support",
    ],
    cta: "Start free trial",
    href: "/register/",
    featured: false,
  },
  {
    name: "Growth",
    price: "$89",
    period: "/month",
    description: "For busy independents: full kitchen routing, allergen tracking, and staff scheduling.",
    features: [
      "1 venue · unlimited covers",
      "Multi-station kitchen display",
      "Allergen & dietary tags",
      "Shift scheduling & labour cost",
      "Review aggregation across leading platforms",
      "Revenue heatmap & turn-time analytics",
      "POS integrations",
      "Priority support",
    ],
    cta: "Start free trial",
    href: "/register/",
    featured: true,
  },
  {
    name: "Multi-site",
    price: "$199",
    period: "/month per venue",
    description: "For groups and franchises: central menu management and cross-venue reporting.",
    features: [
      "Unlimited venues (per-venue pricing)",
      "Centralised menu sync",
      "Group-level reporting & benchmarking",
      "Role-based access by venue",
      "SSO / SAML",
      "Custom integrations",
      "Dedicated onboarding",
      "99.9% uptime SLA",
      "Account manager",
    ],
    cta: "Talk to sales",
    href: "/contact/",
    featured: false,
  },
];

export function PricingPreview() {
  const isMotionSafe = useMotionSafe();

  return (
    <section
      className="relative px-6"
      style={{ paddingTop: "clamp(5rem, 9vh, 9rem)", paddingBottom: "clamp(5rem, 9vh, 9rem)" }}
      aria-labelledby="pricing-heading"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.4]} radius={[0.7, 0.5]} intensity={0.12} />
        </div>
      </div>

      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <MotionDiv
          className="mx-auto mb-14 max-w-2xl text-center"
          initial={isMotionSafe ? { opacity: 0, y: 24 } : undefined}
          whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
          viewport={{ once: true, margin: "-60px" }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="mb-5 inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.28em] text-(--brand-accent-text)">
            <span className="inline-block h-px w-8 bg-(--brand-accent)" aria-hidden="true" />
            Pricing
            <span className="inline-block h-px w-8 bg-(--brand-accent)" aria-hidden="true" />
          </p>
          <h2
            id="pricing-heading"
            className="mb-5 font-display tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(2rem, 3.2vw + 0.5rem, 3.4rem)", lineHeight: "1.08", fontWeight: 400 }}
          >
            Per-venue pricing,{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              not per-cover
            </span>
          </h2>
          <p
            className="mx-auto font-display italic text-(--text-secondary) leading-relaxed"
            style={{ maxWidth: "44ch", fontSize: "clamp(1rem, 0.7vw + 0.6rem, 1.15rem)" }}
          >
            Fourteen-day free trial on every plan. No credit card. No commission on bookings.
          </p>
        </MotionDiv>

        {/* Tiers — laid out as a three-column menu spread, no card chrome */}
        <div className="grid items-stretch gap-0 md:grid-cols-3">
          {PLANS.map((plan, i) => (
            <MenuInsert
              key={plan.name}
              plan={plan}
              index={i}
              isMotionSafe={isMotionSafe}
              showLeftRule={i > 0}
            />
          ))}
        </div>

        {/* Compare link */}
        <div className="mt-14 text-center">
          <Link
            href="/pricing/"
            className="font-display italic text-(--text-secondary) underline-offset-4 hover:text-(--text-primary) hover:underline transition-colors"
            style={{ fontSize: "0.95rem" }}
          >
            See the full menu →
          </Link>
        </div>
      </div>
    </section>
  );
}

function MenuInsert({
  plan,
  index,
  isMotionSafe,
  showLeftRule,
}: {
  plan: Plan;
  index: number;
  isMotionSafe: boolean;
  showLeftRule: boolean;
}) {
  return (
    <MotionDiv
      className={`relative flex flex-col px-6 py-10 sm:px-8 ${
        showLeftRule ? "md:border-l md:border-(--brand-accent)/15" : ""
      } ${plan.featured ? "md:bg-(--brand-accent)/4" : ""}`}
      initial={isMotionSafe ? { opacity: 0, y: 22 } : undefined}
      whileInView={isMotionSafe ? { opacity: 1, y: 0 } : undefined}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.55, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
    >
      {/* Wax-seal monogram on the featured tier — stamped, slightly tilted */}
      {plan.featured && (
        <div
          aria-hidden="true"
          className="absolute -top-2 right-4 sm:right-6 rotate-[6deg] z-10"
          style={{ filter: "drop-shadow(0 8px 14px var(--shadow-ink-55))" }}
        >
          <WaxSealMonogram />
        </div>
      )}

      {/* "Chef's selection" eyebrow on the featured tier */}
      {plan.featured && (
        <p className="mb-2 font-display italic text-(--brand-accent-text)" style={{ fontSize: "0.85rem" }}>
          Chef&apos;s selection
        </p>
      )}

      {/* Tier name */}
      <h3
        className="font-display text-(--text-primary)"
        style={{ fontSize: "clamp(1.4rem, 1.5vw + 0.4rem, 1.75rem)", fontWeight: 500, letterSpacing: "-0.005em" }}
      >
        {plan.name}
      </h3>

      {/* Italic description — like a menu item description */}
      <p
        className="mt-2 font-display italic text-(--text-secondary)"
        style={{ fontSize: "0.95rem", lineHeight: "1.5", maxWidth: "32ch" }}
      >
        {plan.description}
      </p>

      {/* Decorative rule beneath description */}
      <span
        aria-hidden="true"
        className="mt-7 inline-block h-px w-12 bg-(--brand-accent)"
        style={{ opacity: 0.5 }}
      />

      {/* Big price — Lora numerals */}
      <div className="mt-6 flex items-baseline gap-1.5">
        <span
          className="font-display text-(--text-primary)"
          style={{ fontSize: "clamp(2.5rem, 3vw + 0.5rem, 3.4rem)", fontWeight: 400, lineHeight: "1" }}
        >
          {plan.price}
        </span>
        <span
          className="font-display italic text-(--text-tertiary)"
          style={{ fontSize: "0.9rem" }}
        >
          {plan.period}
        </span>
      </div>

      {/* Features — accompaniments list, no boxed checkmarks */}
      <ul className="mt-8 mb-9 flex flex-1 flex-col gap-3">
        {plan.features.map((feat) => (
          <li key={feat} className="flex items-start gap-3 text-sm text-(--text-secondary) leading-snug">
            <Check
              className="mt-0.5 h-4 w-4 shrink-0 text-(--brand-accent)"
              strokeWidth={2.25}
              aria-hidden="true"
            />
            <span>{feat}</span>
          </li>
        ))}
      </ul>

      {/* CTA */}
      <Button
        variant={plan.featured ? "default" : "outline"}
        className="w-full"
        asChild
      >
        <Link href={plan.href}>
          {plan.cta}
          <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
        </Link>
      </Button>
    </MotionDiv>
  );
}

/* Wax-seal monogram — decorative SVG with embossed M.
 * Drawn at 76px to sit elegantly in the corner of the featured tier.
 * Pattern: warm berry disc, faint inset double-ring (embossed), and a
 * dotted concentric ring for the wax-stamp serration. Lora "M" inside. */
function WaxSealMonogram() {
  return (
    <svg width="76" height="76" viewBox="0 0 80 80" role="presentation">
      {/* Outer warm berry fill */}
      <circle cx="40" cy="40" r="36" fill="var(--brand-accent)" />
      {/* Embossed inner ring */}
      <circle
        cx="40" cy="40" r="34.5"
        fill="none"
        stroke="var(--scrim-ink-25)"
        strokeWidth="0.8"
      />
      {/* Decorative dashed concentric ring */}
      <circle
        cx="40" cy="40" r="29"
        fill="none"
        stroke="var(--bg-deep)"
        strokeWidth="0.5"
        strokeDasharray="1.4 2.6"
        opacity="0.6"
      />
      {/* M monogram in Lora */}
      <text
        x="40" y="51"
        fontSize="30"
        fontFamily="var(--font-lora), Georgia, serif"
        fontWeight="500"
        fontStyle="italic"
        fill="var(--bg-deep)"
        textAnchor="middle"
        opacity="0.92"
      >
        M
      </text>
      {/* Tiny ornament dots at 12 and 6 o'clock */}
      <circle cx="40" cy="14" r="0.85" fill="var(--bg-deep)" opacity="0.55" />
      <circle cx="40" cy="66" r="0.85" fill="var(--bg-deep)" opacity="0.55" />
    </svg>
  );
}
