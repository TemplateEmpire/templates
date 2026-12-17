"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useMotionSafe } from "@/lib/motion";
import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { cn } from "@/lib/utils";

type Cycle = "monthly" | "annual";

const TIERS = [
  {
    name: "Starter",
    monthly: 49,
    annual: 39,
    description: "For small teams getting started with spend management.",
    popular: false,
    features: [
      "500 transactions/month",
      "5 virtual cards",
      "3 team seats",
      "USD only",
      "Email support",
    ],
    unavailable: ["Multi-currency", "API access", "Custom integrations", "SSO"],
    cta: "Start free trial",
    href: "/register/",
  },
  {
    name: "Growth",
    monthly: 149,
    annual: 119,
    description: "For scaling teams that need full spend control.",
    popular: true,
    features: [
      "5,000 transactions/month",
      "50 virtual cards",
      "15 team seats",
      "Multi-currency (50+ currencies)",
      "API access",
      "Priority support",
    ],
    unavailable: ["Custom integrations", "SSO"],
    cta: "Start free trial",
    href: "/register/",
  },
  {
    name: "Enterprise",
    monthly: null,
    annual: null,
    description: "Unlimited scale with dedicated support and security.",
    popular: false,
    features: [
      "Unlimited transactions",
      "Unlimited virtual cards",
      "Unlimited seats",
      "Multi-currency (50+ currencies)",
      "API access",
      "Custom integrations",
      "SAML SSO",
      "Dedicated account manager",
      "SLA guarantee",
    ],
    unavailable: [],
    cta: "Contact sales",
    href: "/contact/",
  },
];

const FAQS = [
  {
    q: "Is there a free trial?",
    a: "Yes, all plans include a 14-day free trial. No credit card required.",
  },
  {
    q: "Can I change plans later?",
    a: "Absolutely. Upgrade or downgrade at any time. Changes take effect immediately.",
  },
  {
    q: "What counts as a transaction?",
    a: "Any card spend, bank transfer, or ledger entry. Declined transactions don't count.",
  },
  {
    q: "Do you support multi-entity businesses?",
    a: "Yes, on Growth and Enterprise plans you can manage multiple legal entities under one account.",
  },
];

export default function PricingPage() {
  const [cycle, setCycle] = useState<Cycle>("monthly");
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const rm = !useMotionSafe();

  return (
    <>
      <SiteHeader />
      <main id="main-content" className="pt-16">
        {/* Hero */}
        <section className="py-[clamp(4rem,8vh,6rem)] text-center">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <motion.h1
              initial={{}}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: rm ? 0 : 0.5 }}
              className="font-sans text-4xl font-bold text-foreground sm:text-5xl"
            >
              Pricing that scales with you
            </motion.h1>
            <motion.p
              initial={{}}
              animate={{ opacity: 1 }}
              transition={{ duration: rm ? 0 : 0.5, delay: rm ? 0 : 0.1 }}
              className="mt-4 text-lg text-muted-foreground"
            >
              Simple, transparent pricing. No hidden fees. Cancel anytime.
            </motion.p>

            {/* Billing toggle */}
            <div className="mt-8 inline-flex items-center gap-3 rounded-full border border-border bg-card p-1">
              {(["monthly", "annual"] as Cycle[]).map((c) => (
                <button
                  key={c}
                  onClick={() => setCycle(c)}
                  className={cn(
                    "rounded-full px-5 py-2 text-sm font-medium transition-all",
                    cycle === c
                      ? "bg-primary text-primary-foreground shadow"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {c === "annual" ? "Annual (save 20%)" : "Monthly"}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Tiers */}
        <section className="pb-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
              {TIERS.map((tier, i) => (
                <motion.div
                  key={tier.name}
                  initial={{}}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: rm ? 0 : 0.4, delay: rm ? 0 : i * 0.08 }}
                  className={cn(
                    "relative flex flex-col rounded-xl border p-8",
                    tier.popular
                      ? "border-primary bg-card shadow-lg shadow-primary/10"
                      : "border-border bg-card"
                  )}
                >
                  {tier.popular && (
                    <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-foreground text-background">
                      Most popular
                    </Badge>
                  )}
                  <p className="text-lg font-semibold text-foreground">{tier.name}</p>
                  <p className="mt-1 text-sm text-muted-foreground">{tier.description}</p>

                  <div className="mt-6">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`${tier.name}-${cycle}`}
                        initial={{}}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: rm ? 0 : -6 }}
                        transition={{ duration: rm ? 0 : 0.18 }}
                      >
                        {tier.monthly ? (
                          <div className="num text-4xl font-bold text-foreground">
                            ${cycle === "annual" ? tier.annual : tier.monthly}
                            <span className="text-sm font-normal text-muted-foreground">/mo</span>
                          </div>
                        ) : (
                          <div className="text-4xl font-bold text-foreground">Custom</div>
                        )}
                      </motion.div>
                    </AnimatePresence>
                    {tier.monthly && cycle === "annual" && (
                      <p className="mt-1 text-xs text-muted-foreground">
                        Billed annually (${(tier.annual! * 12).toLocaleString("en-US")}/year)
                      </p>
                    )}
                  </div>

                  <ul className="mt-6 space-y-2.5">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--credit)]" />
                        <span className="text-muted-foreground">{f}</span>
                      </li>
                    ))}
                    {tier.unavailable.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm">
                        <span className="mt-0.5 h-4 w-4 shrink-0 text-center text-xs leading-4 text-muted-foreground">✕</span>
                        <span className="text-muted-foreground line-through">{f}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-8">
                    <Link href={tier.href}>
                      <Button className="w-full" variant={tier.popular ? "default" : "outline"}>
                        {tier.cta}
                      </Button>
                    </Link>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section className="border-t border-border py-20">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-10 text-center text-2xl font-bold text-foreground">
              Frequently asked questions
            </h2>
            <div className="space-y-2">
              {FAQS.map((faq, i) => (
                <div key={i} className="rounded-lg border border-border bg-card">
                  <button
                    onClick={() => setOpenFaq(openFaq === i ? null : i)}
                    className="flex w-full items-center justify-between px-5 py-4 text-left text-sm font-medium text-foreground"
                  >
                    {faq.q}
                    <span className="ml-4 text-muted-foreground">
                      {openFaq === i ? "−" : "+"}
                    </span>
                  </button>
                  <AnimatePresence>
                    {openFaq === i && (
                      <motion.div
                        initial={{}}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: rm ? 0 : 0.2 }}
                        className="overflow-hidden"
                      >
                        <p className="px-5 pb-4 text-sm text-muted-foreground">{faq.a}</p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
