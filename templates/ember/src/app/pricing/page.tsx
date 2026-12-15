"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Check, X } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { FaqAccordion } from "@/components/ui/faq-accordion";
import { PRICING_FAQS } from "@/lib/faq";

const TIERS = [
  {
    name: "Starter",
    monthlyPrice: 0,
    annualPrice: 0,
    description: "Perfect for solo founders just getting started.",
    features: ["Up to 3 users", "5 projects", "Basic analytics", "Community support", "1 GB storage"],
    notIncluded: ["Integrations", "Custom domains", "Priority support", "API access", "SSO / SAML"],
    cta: "Start free",
    href: "/register/",
    highlighted: false,
  },
  {
    name: "Growth",
    monthlyPrice: 59,
    annualPrice: 49,
    description: "For growing startups that need more power.",
    features: ["Unlimited users", "Unlimited projects", "Advanced analytics", "Email support", "25 integrations", "Custom domains", "20 GB storage"],
    notIncluded: ["Priority support", "SSO / SAML", "Custom contracts"],
    cta: "Start free",
    href: "/register/",
    highlighted: true,
  },
  {
    name: "Scale",
    monthlyPrice: 179,
    annualPrice: 149,
    description: "Enterprise-grade for scaling companies.",
    features: ["Everything in Growth", "SSO / SAML", "Priority support", "SLA guarantee", "100+ integrations", "API access", "Custom contracts", "Unlimited storage"],
    notIncluded: [],
    cta: "Contact sales",
    href: "/contact/",
    highlighted: false,
  },
];

const COMPARISON_FEATURES = [
  { feature: "Users", starter: "Up to 3", growth: "Unlimited", scale: "Unlimited" },
  { feature: "Projects", starter: "5", growth: "Unlimited", scale: "Unlimited" },
  { feature: "Analytics", starter: "Basic", growth: "Advanced", scale: "Advanced" },
  { feature: "Storage", starter: "1 GB", growth: "20 GB", scale: "Unlimited" },
  { feature: "Integrations", starter: false, growth: "25", scale: "100+" },
  { feature: "Custom domains", starter: false, growth: true, scale: true },
  { feature: "API access", starter: false, growth: false, scale: true },
  { feature: "SSO / SAML", starter: false, growth: false, scale: true },
  { feature: "Priority support", starter: false, growth: false, scale: true },
  { feature: "SLA guarantee", starter: false, growth: false, scale: true },
];

function CellValue({ value }: { value: string | boolean }) {
  if (value === true) return <Check size={18} className="text-severity-success mx-auto" aria-label="Included" />;
  if (value === false) return <X size={18} className="text-(--muted-fg) mx-auto opacity-40" aria-label="Not included" />;
  return <span className="text-sm text-(--fg)">{value}</span>;
}

export default function PricingPage() {
  const [annual, setAnnual] = useState(true);

  return (
    <>
      <Navbar />
      <main id="main-content">
        {/* Hero */}
        <section className="py-16 lg:py-24 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <h1 className="font-display font-extrabold text-5xl lg:text-6xl text-(--fg) tracking-tight mb-4">
                Simple, transparent pricing
              </h1>
              <p className="text-xl text-(--muted-fg) max-w-xl mx-auto mb-8">
                14-day free trial on all paid plans. No credit card required.
              </p>
              <div className="inline-flex items-center gap-3 bg-(--muted) rounded-full p-1.5" role="group" aria-label="Billing period">
                <button
                  type="button"
                  onClick={() => setAnnual(false)}
                  aria-pressed={!annual}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${!annual ? "bg-(--card) text-(--fg) shadow-sm" : "text-(--muted-fg)"}`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setAnnual(true)}
                  aria-pressed={annual}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors flex items-center gap-2 ${annual ? "bg-(--card) text-(--fg) shadow-sm" : "text-(--muted-fg)"}`}
                >
                  Annual
                  <Badge variant="success" className="text-xs">Save 20%</Badge>
                </button>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Tier cards */}
        <section className="pb-16 lg:pb-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {TIERS.map((tier, i) => (
                <motion.div
                  key={tier.name}
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.1 }}
                  className={`rounded-xl border p-6 flex flex-col relative ${tier.highlighted ? "border-(--primary) card-shadow-hover" : "border-(--border) card-shadow"} bg-(--card)`}
                >
                  {tier.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge variant="primary" className="px-3 py-1 text-xs font-bold">Most popular</Badge>
                    </div>
                  )}
                  <h2 className="font-display font-bold text-lg text-(--fg) mb-1">{tier.name}</h2>
                  <div className="flex items-baseline gap-1 mb-2">
                    <span className="text-4xl font-extrabold font-display text-(--fg)">
                      ${annual ? tier.annualPrice : tier.monthlyPrice}
                    </span>
                    <span className="text-sm text-(--muted-fg)">/mo</span>
                  </div>
                  {annual && tier.annualPrice !== tier.monthlyPrice && (
                    <p className="text-xs text-severity-success font-medium mb-2">Billed annually</p>
                  )}
                  <p className="text-sm text-(--muted-fg) mb-5">{tier.description}</p>
                  <ul className="space-y-2.5 mb-6 flex-1">
                    {tier.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-(--fg)">
                        <Check size={15} className="text-severity-success mt-0.5 shrink-0" />
                        {f}
                      </li>
                    ))}
                    {tier.notIncluded.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-(--muted-fg)">
                        <X size={15} className="mt-0.5 shrink-0 opacity-50" />
                        {f}
                      </li>
                    ))}
                  </ul>
                  <Button variant={tier.highlighted ? "default" : "secondary"} className="w-full" asChild>
                    <Link href={tier.href}>{tier.cta}</Link>
                  </Button>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Comparison table */}
        <motion.section
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="py-16 bg-(--muted)"
        >
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display font-extrabold text-3xl text-(--fg) text-center mb-10">
              Feature comparison
            </h2>
            <div className="overflow-x-auto rounded-xl border border-(--border) bg-(--card)">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-(--border)">
                    <th className="text-left px-6 py-4 text-sm font-semibold text-(--fg)">Feature</th>
                    {TIERS.map((t) => (
                      <th key={t.name} className="text-center px-6 py-4 text-sm font-semibold text-(--fg)">{t.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARISON_FEATURES.map((row, i) => (
                    <tr key={row.feature} className={i % 2 === 0 ? "bg-(--muted)/30" : ""}>
                      <td className="px-6 py-3.5 text-sm text-(--muted-fg)">{row.feature}</td>
                      <td className="px-6 py-3.5 text-center"><CellValue value={row.starter} /></td>
                      <td className="px-6 py-3.5 text-center"><CellValue value={row.growth} /></td>
                      <td className="px-6 py-3.5 text-center"><CellValue value={row.scale} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </motion.section>

        {/* FAQ — FAQPage JSON-LD is emitted server-side from pricing/layout.tsx. */}
        <section className="py-16 lg:py-20" aria-labelledby="pricing-faq-heading">
          <div className="max-w-2xl mx-auto px-4 sm:px-6">
            <motion.div initial={false} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.6 }}>
              <h2 id="pricing-faq-heading" className="font-display font-extrabold text-3xl text-(--fg) text-center mb-10">
                Frequently asked questions
              </h2>
              <div className="rounded-2xl border border-(--border) bg-(--card) px-6 card-shadow-premium">
                <FaqAccordion items={PRICING_FAQS} />
              </div>
            </motion.div>
          </div>
        </section>

        {/* Enterprise CTA */}
        <motion.section
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="pb-20"
        >
          <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
            <div className="rounded-2xl bg-(--muted) border border-(--border) p-10">
              <h2 className="font-display font-bold text-2xl text-(--fg) mb-3">Need something custom?</h2>
              <p className="text-(--muted-fg) mb-6">Talk to our sales team about enterprise plans, custom contracts, and volume discounts.</p>
              <Button size="lg" asChild>
                <Link href="/contact/">Talk to sales</Link>
              </Button>
            </div>
          </div>
        </motion.section>
      </main>
      <Footer />
    </>
  );
}
