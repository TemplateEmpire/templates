"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";

/*
 * Pricing Preview — Marketing home §07
 *
 * Three plan cards with a Monthly/Annual toggle. Annual applies a 20% discount
 * computed client-side; the billing-toggle pill uses Motion `layoutId` so the
 * active-state chip animates between segments.
 *
 * DEMO_CONTENT — prices are placeholder. Replace before publishing.
 */

type Period = "monthly" | "annual";

interface Plan {
  name: string;
  price: number | null; // null = "Custom"
  suffix: string;
  tag: string;
  features: string[];
  cta: { label: string; href: string };
  recommended?: boolean;
}

const PLANS: Plan[] = [
  {
    name: "Starter",
    price: 29,
    suffix: "/vehicle/mo",
    tag: "Up to 25 vehicles · billed monthly",
    features: [
      "Live GPS & telematics",
      "Basic routing",
      "Driver app (iOS / Android)",
      "Email support",
    ],
    cta: { label: "Start free trial", href: "/register/" },
  },
  {
    name: "Scale",
    price: 79,
    suffix: "/vehicle/mo",
    tag: "25–500 vehicles · annual contract",
    features: [
      "Everything in Starter",
      "Advanced route optimisation",
      "Warehouse & yard",
      "Ops analytics + exec report",
      "Priority onboarding",
    ],
    cta: { label: "Book a demo", href: "/contact/" },
    recommended: true,
  },
  {
    name: "Enterprise",
    price: null,
    suffix: "",
    tag: "500+ vehicles · multi-region",
    features: [
      "Everything in Scale",
      "Custom integrations",
      "Dedicated solutions engineer",
      "SSO + audit logs + DPA",
      "99.99% SLA",
    ],
    cta: { label: "Talk to sales", href: "/contact/" },
  },
];

function price(plan: Plan, period: Period) {
  if (plan.price === null) return "Custom";
  const val = period === "annual" ? Math.round(plan.price * 0.8) : plan.price;
  return `$${val}`;
}

export function PricingPreview() {
  const [period, setPeriod] = useState<Period>("monthly");

  return (
    <section
      aria-labelledby="pricing-heading"
      className="px-4 py-24 sm:px-6 lg:px-8 md:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
            Pricing
          </p>
          <h2
            id="pricing-heading"
            className="font-bold leading-[1.05] tracking-[-0.025em] text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-3xl)", fontFamily: "var(--font-display)" }}
          >
            Priced per vehicle.
            <br />
            Not per <em className="not-italic text-[var(--accent-text)]">headache</em>.
          </h2>

          <div
            role="group"
            aria-label="Billing period"
            className="mt-6 inline-flex rounded-full border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-1 font-mono text-xs uppercase tracking-[0.06em]"
          >
            {(["monthly", "annual"] as const).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPeriod(p)}
                aria-pressed={period === p}
                className="relative px-5 py-2 text-[var(--text-tertiary)] transition-colors data-[active=true]:text-[var(--accent-foreground)]"
                data-active={period === p}
              >
                {period === p && (
                  <motion.span
                    layoutId="pricing-pill"
                    className="absolute inset-0 rounded-full bg-[var(--accent)]"
                    transition={{ type: "spring", stiffness: 400, damping: 32 }}
                    aria-hidden="true"
                  />
                )}
                <span className="relative">
                  {p === "monthly" ? "Monthly" : "Annual · save 20%"}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {PLANS.map((plan) => (
            <article
              key={plan.name}
              className={`relative flex min-h-[440px] flex-col rounded-lg border p-8 ${
                plan.recommended
                  ? "border-[var(--accent)] bg-gradient-to-b from-[var(--accent-subtle)] to-[var(--bg-surface)]"
                  : "border-[var(--border-subtle)] bg-[var(--bg-surface)]"
              }`}
            >
              {plan.recommended && (
                <span className="absolute -top-2.5 left-7 rounded-md bg-[var(--accent)] px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.1em] text-[var(--accent-foreground)]">
                  Recommended
                </span>
              )}
              <h3 className="mb-5 font-mono text-xs font-medium uppercase tracking-[0.1em] text-[var(--text-tertiary)]">
                {plan.name}
              </h3>
              <p
                className="font-bold leading-none tracking-[-0.03em] text-[var(--text-primary)]"
                style={{ fontSize: "var(--fs-3xl)", fontFamily: "var(--font-display)" }}
              >
                {price(plan, period)}{" "}
                <small className="font-sans text-sm font-normal text-[var(--text-tertiary)]">
                  {plan.suffix}
                </small>
              </p>
              <p className="mt-2 mb-6 text-sm text-[var(--text-secondary)]">
                {plan.tag}
              </p>
              <ul className="mb-7 text-sm text-[var(--text-secondary)]">
                {plan.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2 border-b border-dashed border-[var(--border-subtle)] py-2 last:border-b-0"
                  >
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-[var(--accent-text)]"
                      aria-hidden="true"
                    />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Button
                variant={plan.recommended ? "default" : "outline"}
                className="mt-auto w-full justify-center"
                asChild
              >
                <Link href={plan.cta.href}>
                  {plan.cta.label}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
