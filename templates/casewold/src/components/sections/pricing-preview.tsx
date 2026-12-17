/*
 * DEMO_CONTENT
 * Pricing preview — Solo $49/mo, Firm $149/mo, Enterprise custom. Replace
 * prices, limits, and feature lists before publishing.
 *
 * The mapped pricing cards keep their staggered CSS `animationDelay` pattern —
 * converting per-item staggers to <RevealOnScroll> with per-item delays would
 * lose the cohesive stagger on the desktop Motion branch.
 */
"use client";

import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const PLANS = [
  {
    name: "Solo",
    price: "$49",
    period: "/month",
    description: "For sole practitioners and small boutique practices.",
    features: [
      "Up to 50 active matters",
      "Unlimited time entries",
      "Document vault (10 GB)",
      "Client directory (100 contacts)",
      "Basic reports",
      "PDF invoices",
      "Email support",
    ],
    cta: "Start free trial",
    href: "/register/",
    featured: false,
  },
  {
    name: "Firm",
    price: "$149",
    period: "/month",
    description: "For growing firms that need team workflows and advanced billing.",
    features: [
      "Unlimited active matters",
      "Unlimited contacts",
      "Unlimited time entries",
      "Document vault (100 GB)",
      "Full team collaboration",
      "LEDES invoice export",
      "Court calendar & deadline tracking",
      "Conflict checking",
      "Advanced reports & P&L",
      "Priority support",
    ],
    cta: "Start free trial",
    href: "/register/",
    featured: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For multi-office firms with custom workflows and compliance needs.",
    features: [
      "Everything in Firm",
      "Unlimited storage",
      "SSO / SAML",
      "Custom matter fields",
      "Dedicated onboarding",
      "Target uptime (99.9%)",
      "API access",
    ],
    cta: "Talk to sales",
    href: "/contact/",
    featured: false,
  },
];

export function PricingPreview() {
  return (
    <section
      className="relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
      aria-labelledby="pricing-heading"
    >
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.4]} radius={[0.7, 0.5]} intensity={0.12} />
        </div>
      </div>

      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <RevealOnScroll variant="fade-up" className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Pricing
          </p>
          <h2
            id="pricing-heading"
            className="mb-4 font-display font-normal tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(1.8rem, 3vw + 0.5rem, 3rem)" }}
          >
            Simple pricing,{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              no surprises
            </span>
          </h2>
          <p className="text-(--text-secondary)" style={{ fontSize: "clamp(0.95rem, 1vw + 0.5rem, 1.125rem)" }}>
            {/* [CUSTOMISE: update trial length and credit-card policy to match your actual offer] */}
            14-day free trial on all plans. No credit card required.
          </p>
        </RevealOnScroll>

        {/* Plans — featured card sits higher via negative margin */}
        <div className="grid gap-6 md:grid-cols-3 md:items-end">
          {PLANS.map((plan, i) => (
            <div
              key={plan.name}
              className={`animate-fade-up relative flex flex-col rounded-2xl border p-8 transition-all duration-300 ${
                plan.featured
                  ? "border-(--brand-accent)/50 shadow-[0_0_60px_var(--brand-glow)] md:scale-105 z-10"
                  : "border-tint/6 bg-(--bg-surface) hover:border-(--brand-accent)/20"
              }`}
              style={{
                animationDelay: `${100 + i * 100}ms`,
                ...(plan.featured
                  ? { background: "linear-gradient(to bottom, var(--bg-elevated), var(--bg-surface))" }
                  : {}),
              }}
            >
              {plan.featured && (
                <div
                  className="absolute -top-4 left-1/2 -translate-x-1/2 flex items-center gap-1.5 rounded-full border border-(--brand-accent)/40 bg-(--brand-accent)/15 px-5 py-1.5 text-xs font-bold uppercase tracking-wider text-(--brand-accent-text) backdrop-blur-sm shadow-[0_0_20px_var(--brand-glow)]"
                >
                  <span
                    className="inline-block h-1.5 w-1.5 rounded-full bg-(--brand-accent)"
                    aria-hidden="true"
                  />
                  Most popular
                </div>
              )}

              <div className="mb-6">
                <h3 className="mb-1 text-base font-semibold text-(--text-primary)">{plan.name}</h3>
                <div className="mb-2 flex items-end gap-1">
                  <span
                    className="font-display font-normal"
                    style={{ fontSize: "clamp(1.8rem, 3vw, 2.5rem)", color: "var(--text-primary)" }}
                  >
                    {plan.price}
                  </span>
                  {plan.period && (
                    <span className="mb-1 text-sm text-(--text-secondary)">{plan.period}</span>
                  )}
                </div>
                <p className="text-xs text-(--text-secondary) leading-relaxed">{plan.description}</p>
              </div>

              <ul className="mb-8 flex flex-1 flex-col gap-3">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-xs text-(--text-secondary)">
                    <Check
                      className="mt-0.5 h-4 w-4 shrink-0 text-(--brand-accent-text)"
                      aria-hidden="true"
                    />
                    {feat}
                  </li>
                ))}
              </ul>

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
            </div>
          ))}
        </div>

        {/* Compare link */}
        <div className="mt-10 text-center">
          <Link
            href="/pricing/"
            className="text-sm text-(--text-secondary) underline-offset-4 hover:text-(--text-primary) hover:underline transition-colors"
          >
            Compare all features →
          </Link>
        </div>
      </div>
    </section>
  );
}
