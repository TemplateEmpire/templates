"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { Check } from "lucide-react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { MotionDiv, MotionSection, motion, useMotionSafe } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { CardHighlighter } from "@/components/ui/card-highlighter";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_CONFIG } from "@/lib/site-config";

/* DEMO_CONTENT */

const PLANS = [
  {
    name: "Free",
    monthly: { price: "$0", period: "forever" },
    annual: { price: "$0", period: "forever" },
    description: "For side projects and experimentation.",
    cta: "Start free",
    ctaHref: SITE_CONFIG.routes.signUp,
    ctaVariant: "secondary" as const,
    popular: false,
    features: ["1,000 API requests / month", "2 API keys", "Community support", "1 webhook endpoint", "7-day event retention"],
  },
  {
    name: "Pro",
    monthly: { price: "$49", period: "/month" },
    annual: { price: "$39", period: "/month, billed annually" },
    description: "For startups shipping to production.",
    cta: "Start trial",
    ctaHref: SITE_CONFIG.routes.startTrial,
    ctaVariant: "primary" as const,
    popular: true,
    features: [
      "500,000 API requests / month",
      "Unlimited API keys",
      "Priority support",
      "25 webhook endpoints",
      "90-day event retention",
      "Audit logs",
    ],
  },
  {
    name: "Enterprise",
    monthly: { price: "Custom", period: "" },
    annual: { price: "Custom", period: "" },
    description: "For organizations with advanced needs.",
    cta: "Contact sales",
    ctaHref: SITE_CONFIG.routes.contactSales,
    ctaVariant: "secondary" as const,
    popular: false,
    features: [
      "Volume-based API limits",
      "Custom usage limits",
      "Dedicated support engineer",
      "99.97% uptime SLA",
      "Custom SLAs",
      "Continuous compliance monitoring",
      "Audit-ready evidence exports",
      "Custom domains",
      "Advanced access controls",
    ],
  },
] as const;

export default function PricingPage() {
  const headingRef = useRef<HTMLDivElement>(null);
  const [billingPeriod, setBillingPeriod] = useState<"monthly" | "annual">("monthly");
  const motionSafe = useMotionSafe();

  useGSAP(
    () => {
      const el = headingRef.current;
      if (!el) return;

      const prefersReduced = globalThis.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
      if (prefersReduced) return;

      const words = el.querySelectorAll(".pricing-word");
      gsap.from(words, {
        y: 50,
        rotateX: 35,
        stagger: 0.07,
        duration: 0.8,
        ease: "power3.out",
      });
    },
    { scope: headingRef },
  );

  return (
    <>
      <SiteHeader />

      <main id="main-content" className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
        <MotionSection variants={smoothStagger} initial="hidden" animate="visible">
          {/* Header with GSAP word reveal */}
          <div ref={headingRef} className="text-center" style={{ perspective: "600px" }}>
            <h1 className="text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl lg:text-5xl">
              {"Simple, predictable pricing".split(" ").map((word, i) => (
                <span key={`pw-${String(i)}`} className="pricing-word mr-[0.3em] inline-block">
                  {word}
                </span>
              ))}
            </h1>
            <p className="mx-auto mt-4 max-w-lg text-base text-[var(--text-secondary)]">
              Start free, scale as you grow. Upgrade when you outgrow the free tier.
            </p>

            <div className="mt-8 inline-grid grid-cols-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)] p-1 [box-shadow:inset_0_2px_4px_var(--shadow-drop-soft)]">
              {(["monthly", "annual"] as const).map((period) => (
                <button
                  key={period}
                  type="button"
                  aria-pressed={billingPeriod === period}
                  onClick={() => setBillingPeriod(period)}
                  className={`relative min-h-10 overflow-hidden rounded-full px-4 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)] ${
                    billingPeriod === period ? "text-[var(--bg-deep)]" : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {billingPeriod === period && (
                    <motion.span
                      layoutId="billing-period-indicator"
                      className="absolute inset-0 rounded-full bg-[var(--brand-accent)]"
                      transition={motionSafe ? { type: "spring", stiffness: 420, damping: 34, mass: 0.7 } : { duration: 0 }}
                    />
                  )}
                  <span className="relative z-10">{period === "monthly" ? "Monthly" : "Annual"}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Plans with CardHighlighter */}
          <CardHighlighter className="mt-12 grid gap-4 pt-5 lg:grid-cols-3">
            {PLANS.map((plan) => {
              const price = plan[billingPeriod];
              return (
                <MotionDiv key={plan.name} variants={smoothFadeUp} className={plan.popular ? "lg:scale-[1.02]" : undefined}>
                  <div
                    className={`card-highlighter-item relative h-full rounded-lg border p-8 transition-shadow ${plan.popular ? "pt-12" : ""} ${
                      plan.popular
                        ? "border-[var(--brand-accent)] bg-[var(--bg-surface)] shadow-[0_0_44px_var(--brand-glow)]"
                        : "border-[var(--border-primary)] bg-[var(--bg-surface)]"
                    }`}
                  >
                    {plan.popular && (
                      <span className="absolute left-6 top-4 rounded-full bg-[var(--brand-accent)] px-3 py-0.5 text-xs font-medium text-[var(--bg-deep)]">
                        Most popular
                      </span>
                    )}

                    <h2 className="text-sm font-medium text-[var(--text-secondary)]">{plan.name}</h2>
                    <div className="mt-3 flex items-baseline gap-1">
                      <span className="text-4xl font-bold tabular-nums text-[var(--text-primary)]">{price.price}</span>
                      {price.period && (
                        <span className="max-w-[8rem] text-sm leading-tight text-[var(--text-tertiary)]">{price.period}</span>
                      )}
                    </div>
                    <p className="mt-3 text-sm text-[var(--text-tertiary)]">{plan.description}</p>

                    <Link
                      href={plan.ctaHref}
                      className={`mt-6 block w-full rounded-md px-4 py-2.5 text-center text-sm font-medium transition-colors ${
                        plan.ctaVariant === "primary"
                          ? "bg-[var(--brand-accent)] text-[var(--bg-deep)] hover:bg-[var(--brand-accent-hover)]"
                          : "border border-[var(--border-primary)] text-[var(--text-primary)] hover:bg-[var(--hover-bg)]"
                      }`}
                    >
                      {plan.cta}
                    </Link>

                    <ul className="mt-8 space-y-3">
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-start gap-3 text-sm">
                          <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]" />
                          <span className="text-[var(--text-secondary)]">{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </MotionDiv>
              );
            })}
          </CardHighlighter>

          {/* FAQ teaser */}
          <MotionDiv variants={smoothFadeUp} className="mt-16 text-center">
            <p className="text-sm text-[var(--text-tertiary)]">
              Have questions?{" "}
              <Link href="/docs/" className="text-[var(--brand-accent)] underline">
                Read our FAQ
              </Link>{" "}
              or{" "}
              <Link href="/contact/" className="text-[var(--brand-accent)] underline">
                contact sales
              </Link>
              .
            </p>
          </MotionDiv>
        </MotionSection>
      </main>

      <SiteFooter />
    </>
  );
}
