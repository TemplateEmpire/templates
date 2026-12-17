"use client";

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { CheckCircle2, X as XIcon, HelpCircle } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

const PLANS = [
  {
    name: "Starter",
    monthlyPrice: 599,
    yearlyPrice: 479,
    desc: "For growing security teams getting started with SecOps.",
    accentColor: "border-border",
    highlight: false,
    features: {
      "Core Platform": [
        { label: "Analysts / seats", value: "5" },
        { label: "Events per month", value: "1B" },
        { label: "Data retention",   value: "30 days" },
        { label: "Endpoints",        value: "50" },
      ],
      "Detection & Response": [
        { label: "SIEM",                   value: true  },
        { label: "Threat Intel Feed",      value: true  },
        { label: "SOAR Playbooks",         value: "10 built-in" },
        { label: "EDR",                    value: false },
        { label: "Custom ML models",       value: false },
      ],
      "Compliance": [
        { label: "SOC2 controls",   value: false },
        { label: "Evidence collect",value: false },
        { label: "Audit reports",   value: false },
      ],
      "Support": [
        { label: "Response SLA",    value: "2 business days" },
        { label: "Dedicated CSM",   value: false },
        { label: "24/7 SOC support",value: false },
      ],
    },
  },
  {
    name: "Professional",
    monthlyPrice: 1499,
    yearlyPrice: 1199,
    desc: "For enterprise security operations centres running at scale.",
    accentColor: "border-primary/40",
    highlight: true,
    features: {
      "Core Platform": [
        { label: "Analysts / seats", value: "Unlimited" },
        { label: "Events per month", value: "10B" },
        { label: "Data retention",   value: "1 year" },
        { label: "Endpoints",        value: "Unlimited" },
      ],
      "Detection & Response": [
        { label: "SIEM",                   value: true },
        { label: "Threat Intel Feed",      value: true },
        { label: "SOAR Playbooks",         value: "Unlimited" },
        { label: "EDR",                    value: true },
        { label: "Custom ML models",       value: true },
      ],
      "Compliance": [
        { label: "SOC2 controls",   value: true },
        { label: "Evidence collect",value: true },
        { label: "Audit reports",   value: true },
      ],
      "Support": [
        { label: "Response SLA",    value: "4 hours" },
        { label: "Dedicated CSM",   value: true },
        { label: "24/7 SOC support",value: true },
      ],
    },
  },
  {
    name: "Enterprise",
    monthlyPrice: null,
    yearlyPrice: null,
    desc: "For critical infrastructure and highly regulated industries.",
    accentColor: "border-info/30",
    highlight: false,
    features: {
      "Core Platform": [
        { label: "Analysts / seats", value: "Unlimited" },
        { label: "Events per month", value: "Custom" },
        { label: "Data retention",   value: "Custom" },
        { label: "Endpoints",        value: "Unlimited" },
      ],
      "Detection & Response": [
        { label: "SIEM",                   value: true },
        { label: "Threat Intel Feed",      value: true },
        { label: "SOAR Playbooks",         value: "Unlimited" },
        { label: "EDR",                    value: true },
        { label: "Custom ML models",       value: true },
      ],
      "Compliance": [
        { label: "SOC2 controls",   value: true },
        { label: "Evidence collect",value: true },
        { label: "Audit reports",   value: true },
      ],
      "Support": [
        { label: "Response SLA",    value: "30 minutes" },
        { label: "Dedicated CSM",   value: true },
        { label: "24/7 SOC support",value: true },
      ],
    },
  },
] as const;

const ADD_ONS = [
  { name: "Advanced Threat Intel",   price: "$299/mo", desc: "Dark web monitoring, nation-state feeds, zero-day alerts" },
  { name: "HIPAA Compliance Pack",   price: "$199/mo", desc: "Automated PHI detection, audit logging, BAA included" },
  { name: "FedRAMP Moderate",        price: "Custom",  desc: "Government-grade controls, US-only data residency" },
  { name: "On-Prem Deployment",      price: "Custom",  desc: "Full air-gapped deployment on your own infrastructure" },
  { name: "Red Team Simulations",    price: "$999/qtr", desc: "Quarterly adversary simulations with full debrief report" },
  { name: "Executive Risk Reports",  price: "$149/mo", desc: "Board-ready PDF reports, risk scoring, trend analysis" },
];

function FeatureValue({ value }: { value: string | boolean }) {
  if (value === true)  return <CheckCircle2 className="h-4 w-4 text-safe mx-auto" />;
  if (value === false) return <XIcon className="h-4 w-4 text-muted-foreground/30 mx-auto" />;
  return <span className="text-xs text-foreground">{value}</span>;
}

export default function PricingPage() {
  const [yearly, setYearly] = useState(false);
  // Motion's layoutId engine ignores CSS `motion-reduce` classes — must
  // gate the layout animation itself. Mirrors the dashboard-shell sidebar
  // + settings tab indicator pattern.
  const prefersReduced = useReducedMotion();

  return (
    <>
      <SiteHeader />

      <main id="main-content">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        {/* Header */}
        <div
          className="text-center mb-12"
        >
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl mb-4">
            Simple, transparent pricing
          </h1>
          <p className="text-muted-foreground max-w-xl mx-auto mb-8">
            No hidden fees. No per-analyst seat traps. Start free, scale as you grow.
          </p>

          {/* Billing toggle — sliding pill indicator. The shared `layoutId`
              lets Motion spring-physics the pill across the two buttons.
              `motion-reduce` users get the same indicator without the
              spring animation. */}
          <div role="radiogroup" aria-label="Billing period" className="relative inline-flex items-center gap-1 rounded-full border border-border bg-surface-1 p-1">
            <button
              type="button"
              role="radio"
              aria-checked={!yearly}
              onClick={() => setYearly(false)}
              className={`relative z-10 rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-background ${!yearly ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {!yearly && (
                <motion.span
                  {...(prefersReduced ? {} : { layoutId: "pricing-toggle-pill" })}
                  className="absolute inset-0 -z-10 rounded-full bg-surface-3"
                  transition={prefersReduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              Monthly
            </button>
            <button
              type="button"
              role="radio"
              aria-checked={yearly}
              onClick={() => setYearly(true)}
              className={`relative z-10 rounded-full px-4 py-1.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)] focus-visible:ring-offset-2 focus-visible:ring-offset-background ${yearly ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {yearly && (
                <motion.span
                  {...(prefersReduced ? {} : { layoutId: "pricing-toggle-pill" })}
                  className="absolute inset-0 -z-10 rounded-full bg-surface-3"
                  transition={prefersReduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              Annual
              <span className="ml-2 badge-safe text-[10px] rounded-full px-1.5 py-0.5">−20%</span>
            </button>
          </div>
        </div>

        {/* Plan cards */}
        <div className="grid gap-4 sm:grid-cols-3 mb-16">
          {PLANS.map((plan, i) => (
            /* Entry animation: CSS-first .animate-fade-up with per-card
               stagger via inline animation-delay (see globals.css).
               Previously a MotionDiv whileInView — pure declarative
               entry, no runtime state. */
            <div
              key={plan.name}
              style={{ animationDelay: `${i * 70}ms` }}
              className={`animate-fade-up relative rounded-xl border ${plan.accentColor} p-6 transition-transform ${
                plan.highlight
                  ? "bg-gradient-to-b from-[var(--brand-glow-subtle)] to-surface-1 md:scale-[1.02] md:shadow-[0_0_40px_var(--brand-glow-subtle)] motion-reduce:md:scale-100"
                  : "bg-surface-1"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="rounded-full bg-[var(--brand-accent)] px-3 py-1 text-xs font-mono font-semibold text-[var(--brand-accent-foreground)]">Most Popular</span>
                </div>
              )}
              <div className="text-sm font-semibold mb-1">{plan.name}</div>
              <div className="text-xs text-muted-foreground mb-5">{plan.desc}</div>

              <div className="mb-6 min-h-[56px] flex flex-col justify-center">
                {plan.monthlyPrice ? (
                  <>
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold font-mono">
                        ${yearly ? plan.yearlyPrice : plan.monthlyPrice}
                      </span>
                      <span className="text-xs text-muted-foreground">/mo</span>
                    </div>
                    {yearly && (
                      <div className="text-xs text-muted-foreground mt-1">
                        Billed annually · Save ${(plan.monthlyPrice - plan.yearlyPrice) * 12}/yr
                      </div>
                    )}
                  </>
                ) : (
                  <span className="text-3xl font-bold font-mono text-muted-foreground">Custom</span>
                )}
              </div>

              <Link href={plan.name === "Enterprise" ? "/about" : "/register"}
                className={`block rounded-lg px-4 py-2.5 text-center text-sm font-medium transition-all mb-6 ${
                  plan.highlight
                    ? "bg-[var(--brand-accent)] text-[var(--brand-accent-foreground)] hover:bg-[var(--brand-accent-hover)] hover:shadow-lg hover:shadow-[0_0_24px_var(--brand-glow)]"
                    : "border border-border text-foreground hover:bg-surface-2"
                }`}
              >
                {plan.name === "Enterprise" ? "Contact Sales" : plan.highlight ? "Get Demo" : "Start Free Trial"}
              </Link>

              {/* Feature groups */}
              <div className="space-y-5">
                {(Object.entries(plan.features) as [string, { label: string; value: string | boolean }[]][]).map(([group, items]) => (
                  <div key={group}>
                    <div className="text-[10px] uppercase tracking-widest text-muted-foreground mb-2">{group}</div>
                    <ul className="space-y-2">
                      {items.map((item) => (
                        <li key={item.label} className="flex items-center justify-between gap-3">
                          <span className="text-xs text-muted-foreground flex items-center gap-1">
                            {item.label}
                          </span>
                          <span className="text-right">
                            <FeatureValue value={item.value} />
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>

        {/* Add-ons */}
        <div className="mb-16">
          {/* Entry animation: CSS-first .animate-fade-up. */}
          <div className="animate-fade-up text-center mb-8">
            <h2 className="text-2xl font-bold mb-2">Compliance & Security Add-ons</h2>
            <p className="text-muted-foreground text-sm">Extend your coverage with specialized modules</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {ADD_ONS.map((addon, i) => (
              /* Entry animation: CSS-first .animate-fade-up with stagger. */
              <div
                key={addon.name}
                style={{ animationDelay: `${i * 50}ms` }}
                className="animate-fade-up flex items-start justify-between gap-4 rounded-xl border border-border bg-surface-1 px-5 py-4"
              >
                <div>
                  <div className="text-sm font-medium text-foreground mb-1">{addon.name}</div>
                  <div className="text-xs text-muted-foreground">{addon.desc}</div>
                </div>
                <div className="shrink-0 text-sm font-semibold font-mono text-info">{addon.price}</div>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ teaser */}
        <div className="rounded-xl border border-border bg-surface-1 p-8 text-center">
          <HelpCircle className="h-8 w-8 text-muted-foreground mx-auto mb-3" />
          <h3 className="text-lg font-semibold mb-2">Questions about pricing?</h3>
          <p className="text-sm text-muted-foreground mb-5">Our security sales team can walk you through the right plan for your stack and compliance requirements.</p>
          <div className="flex items-center justify-center gap-3">
            <Link href="/about/" className="rounded-lg border border-border px-5 py-2 text-sm font-medium hover:bg-surface-2 transition-colors">
              Talk to Sales
            </Link>
            <Link href="/docs/" className="text-sm text-info hover:underline">
              Read the docs →
            </Link>
          </div>
        </div>
      </div>
      </main>

      <SiteFooter />
    </>
  );
}

