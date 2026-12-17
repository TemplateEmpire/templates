"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import { Check, ChevronDown, ChevronUp, Minus } from "lucide-react";
import { cn } from "@/lib/utils";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SITE_CONFIG } from "@/config/site";

const { hipaaEnabled, soc2Enabled } = SITE_CONFIG.compliance;

/* ── Data ─────────────────────────────────────────────────────────── */

const CLINIC_FEATURES = [
  "Patient portal (unlimited patients)",
  "Scheduling (up to 500 appts/mo)",
  "Health records & visit notes",
  hipaaEnabled ? "Secure HIPAA-compliant messaging" : "Secure messaging",
  "Mobile-optimised web app (iOS & Android browsers)",
  "Basic analytics dashboard",
  "Email support (48h response)",
  ...(hipaaEnabled ? ["HIPAA Business Associate Agreement"] : []),
  "2 administrator seats",
  "Standard EHR integrations",
];

const HOSPITAL_FEATURES = [
  ...CLINIC_FEATURES.slice(0, 7),
  "Priority support (4h response)",
  "Phone & chat support",
  "Staff training & onboarding",
  "Advanced analytics + custom reports",
  "Custom branding & white-labeling",
  hipaaEnabled ? "EHR integrations (HL7 FHIR R4)" : "EHR integrations",
  "10 administrator seats",
  hipaaEnabled ? "Full REST & FHIR API access" : "Full REST API access",
];

const ENTERPRISE_FEATURES = [
  ...HOSPITAL_FEATURES,
  "Dedicated Customer Success Manager",
  "Custom integrations (any EHR/system)",
  "On-premise or private cloud option",
  "99.9% uptime SLA",
  "SSO / SAML federation",
  "Comprehensive audit logs",
  "Custom contracts & invoicing",
  ...(soc2Enabled ? ["SOC 2 Type II report available"] : []),
];

const TIERS = [
  {
    name: "Clinic",
    monthly: 149,
    annual: 119,
    description: "Up to 5 providers",
    features: CLINIC_FEATURES,
    cta: "Start free trial",
    popular: false,
  },
  {
    name: "Hospital",
    monthly: 499,
    annual: 399,
    description: "Up to 25 providers",
    features: HOSPITAL_FEATURES,
    cta: "Start free trial",
    popular: true,
  },
  {
    name: "Enterprise",
    monthly: null,
    annual: null,
    description: "Unlimited providers",
    features: ENTERPRISE_FEATURES,
    cta: "Contact sales",
    popular: false,
  },
];

const ADDONS = [
  ...(hipaaEnabled
    ? [{ name: "HITRUST Certification Add-on", price: "+$200/mo", included: false }]
    : []),
  { name: "Advanced Audit Logging", price: "+$50/mo", included: false },
  ...(hipaaEnabled
    ? [{ name: "Business Associate Agreement (BAA)", price: "Included", included: true }]
    : []),
];

const FAQS = [
  ...(hipaaEnabled
    ? [
        {
          q: `Is ${SITE_CONFIG.name} HIPAA compliant?`,
          a: `Yes. ${SITE_CONFIG.name} is built to HIPAA standards from the ground up. All data is encrypted in transit and at rest (AES-256). We sign a Business Associate Agreement (BAA) with every customer, and our infrastructure undergoes annual third-party security audits.`,
        },
        {
          q: "Where is patient data stored?",
          a: "Patient data is stored in HIPAA-compliant AWS infrastructure located in the United States. We never sell or share patient data with third parties. Enterprise customers can request a private cloud or on-premise deployment.",
        },
      ]
    : [
        {
          q: "Where is patient data stored?",
          a: "Patient data is stored in cloud infrastructure located in the United States. We never sell or share patient data with third parties. Enterprise customers can request a private cloud or on-premise deployment.",
        },
      ]),
  {
    q: "How long does implementation take?",
    a: "Most Clinic customers are live within 1–2 days. Hospital plans include a guided onboarding process that typically takes 1–2 weeks. Enterprise customers receive a dedicated implementation team and project timeline.",
  },
  ...(hipaaEnabled
    ? [
        {
          q: `Does ${SITE_CONFIG.name} integrate with major EHR systems?`,
          a: "Hospital and Enterprise plans include native HL7 FHIR R4 integrations with leading EHR platforms. We maintain pre-built connectors for the top EHR vendors and support custom integrations on Enterprise.",
        },
      ]
    : [
        {
          q: `Does ${SITE_CONFIG.name} integrate with major EHR systems?`,
          a: "Hospital and Enterprise plans include EHR integrations with leading EHR platforms. We maintain pre-built connectors for the top EHR vendors and support custom integrations on Enterprise.",
        },
      ]),
  {
    q: "Can I switch plans later?",
    a: "Absolutely. You can upgrade your plan at any time and we'll prorate the difference. Downgrades take effect at the end of your billing cycle. Annual customers who upgrade mid-year receive a prorated credit.",
  },
  {
    q: "What is your refund policy?",
    a: `We offer a 14-day free trial for all new Clinic and Hospital plan subscriptions. If ${SITE_CONFIG.name} isn't the right fit, cancel before the trial ends. No charge, no questions asked.`,
  },
];

/* ── Sub-components ───────────────────────────────────────────────── */

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  const reduced = !useMotionSafe();

  return (
    <div className="border-b border-border last:border-0">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex w-full items-center justify-between py-5 text-left"
        aria-expanded={open}
      >
        <span className="pr-8 text-sm font-semibold text-foreground">{q}</span>
        {open ? (
          <ChevronUp className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        ) : (
          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />
        )}
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={false}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: reduced ? 0 : 0.2, ease: "easeOut" }}
            className="overflow-hidden"
          >
            <p className="pb-5 text-sm leading-relaxed text-muted-foreground">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ── Page ─────────────────────────────────────────────────────────── */

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);
  const reduced = !useMotionSafe();

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <section className="py-16 text-center sm:py-24">
          <div className="mx-auto max-w-3xl px-4">
            <h1 className="mb-4 text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
              Simple, transparent pricing
            </h1>
            <p className="mb-10 text-lg text-muted-foreground">
              {hipaaEnabled
                ? "HIPAA-compliant telehealth for every size of care team. Start free, scale when you're ready."
                : "Telehealth for every size of care team. Start free, scale when you're ready."}
            </p>

            {/* Billing toggle */}
            <div className="inline-flex items-center gap-3 rounded-xl border border-border bg-card p-1.5">
              <button
                type="button"
                onClick={() => setAnnual(false)}
                className={cn(
                  "rounded-lg px-5 py-2 text-sm font-medium transition-colors",
                  !annual
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Monthly
              </button>
              <button
                type="button"
                onClick={() => setAnnual(true)}
                className={cn(
                  "flex items-center gap-2 rounded-lg px-5 py-2 text-sm font-medium transition-colors",
                  annual
                    ? "bg-primary text-primary-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground",
                )}
              >
                Annual
                <AnimatePresence>
                  {annual && (
                    <motion.span
                      initial={false}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: reduced ? 1 : 0.7 }}
                      className="rounded-full bg-primary-foreground/20 px-1.5 py-0.5 text-xs font-bold"
                    >
                      Save 20%
                    </motion.span>
                  )}
                </AnimatePresence>
              </button>
            </div>
          </div>
        </section>

        {/* ── Pricing cards ─────────────────────────────────────────── */}
        <section className="pb-16 sm:pb-24">
          <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:px-6 lg:grid-cols-3 lg:px-8">
            {TIERS.map((tier) => (
              <div
                key={tier.name}
                className={cn(
                  "relative flex flex-col rounded-2xl border bg-card p-8",
                  tier.popular
                    ? "border-primary shadow-lg shadow-primary/10"
                    : "border-border",
                )}
              >
                {tier.popular && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2">
                    <span className="rounded-full bg-primary px-4 py-1 text-xs font-bold text-primary-foreground">
                      Most Popular
                    </span>
                  </div>
                )}

                <div className="mb-6">
                  <p className="text-xl font-bold text-foreground">{tier.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{tier.description}</p>

                  <div className="mt-4 flex items-end gap-1">
                    {tier.monthly !== null ? (
                      <>
                        <span className="text-4xl font-bold text-foreground">
                          ${annual ? tier.annual : tier.monthly}
                        </span>
                        <span className="mb-1 text-sm text-muted-foreground">/mo</span>
                      </>
                    ) : (
                      <span className="text-3xl font-bold text-foreground">Custom</span>
                    )}
                  </div>
                  {tier.monthly !== null && annual && (
                    <p className="mt-1 text-xs text-muted-foreground">
                      Billed annually · ${(tier.annual! * 12).toLocaleString("en-US")}/yr
                    </p>
                  )}
                </div>

                <a
                  href="/register/"
                  className={cn(
                    "mb-8 flex h-11 items-center justify-center rounded-lg text-sm font-semibold transition-opacity hover:opacity-90",
                    tier.popular
                      ? "bg-primary text-primary-foreground"
                      : "border border-border text-foreground hover:bg-muted",
                  )}
                >
                  {tier.cta}
                </a>

                <ul className="space-y-3">
                  {tier.features.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                      <span className="text-sm text-foreground">{f}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        {/* ── Compliance add-ons ────────────────────────────────────── */}
        <section className="bg-muted/50 py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-2 text-center text-2xl font-bold text-foreground">
              Compliance Add-ons
            </h2>
            <p className="mb-10 text-center text-sm text-muted-foreground">
              Enhance your compliance posture with additional certifications and tooling.
            </p>
            <div className="overflow-hidden rounded-2xl border border-border bg-card">
              {ADDONS.map((addon, i) => (
                <div
                  key={addon.name}
                  className={cn(
                    "flex items-center justify-between px-6 py-4",
                    i < ADDONS.length - 1 && "border-b border-border",
                  )}
                >
                  <div className="flex items-center gap-3">
                    {addon.included ? (
                      <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                    ) : (
                      <Minus className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
                    )}
                    <span className="text-sm font-medium text-foreground">{addon.name}</span>
                  </div>
                  <span
                    className={cn(
                      "text-sm font-semibold",
                      addon.included ? "text-primary" : "text-foreground",
                    )}
                  >
                    {addon.price}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── FAQ ───────────────────────────────────────────────────── */}
        <section className="py-16 sm:py-24">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-2 text-center text-2xl font-bold text-foreground">
              Frequently asked questions
            </h2>
            <p className="mb-10 text-center text-sm text-muted-foreground">
              Everything you need to know before getting started.
            </p>
            <div className="rounded-2xl border border-border bg-card px-6">
              {FAQS.map((faq) => (
                <FaqItem key={faq.q} q={faq.q} a={faq.a} />
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA banner ────────────────────────────────────────────── */}
        <section className="pb-16 sm:pb-24">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl px-8 py-12 text-center text-white" style={{ background: "linear-gradient(to bottom right, var(--p-accent-700), var(--p-accent-500))" }}>
              <h2 className="mb-3 text-2xl font-bold sm:text-3xl">
                Start your 14-day free trial
              </h2>
              <p className="mb-8 text-white/85">
                No credit card required. Cancel any time.
                {hipaaEnabled ? " HIPAA BAA included with every account." : ""}
              </p>
              <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                <a
                  href="/register/"
                  className="flex h-11 items-center justify-center rounded-lg bg-white px-8 text-sm font-semibold text-[var(--p-accent-700)] transition-opacity hover:opacity-90"
                >
                  Get started free
                </a>
                <a
                  href="/contact/"
                  className="flex h-11 items-center justify-center rounded-lg border border-white/40 px-8 text-sm font-semibold text-white transition-colors hover:bg-white/10"
                >
                  Talk to sales
                </a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
