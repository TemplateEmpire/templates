/* DEMO_CONTENT
 * Pricing preview section for Tendholt — Service Business CRM.
 * Replace tiers, prices, and features with your own before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { BRAND, DURATION, STAGGER } from "@/lib/tokens";
import { AmbientGlow } from "@/components/ui/ambient-glow";

const TIERS = [
  {
    name: "Starter",
    price: "Free",
    period: "14-day trial",
    description: "Everything you need to get your first booking.",
    features: [
      "Up to 50 bookings/month",
      "Client profiles",
      "Payment processing",
      "Email reminders",
      "Mobile app",
    ],
    cta: "Start free trial",
    href: "/register/",
    featured: false,
  },
  {
    name: "Pro",
    price: "£29",
    period: "/month",
    description: "For growing businesses that need more power.",
    features: [
      "Unlimited bookings",
      "SMS reminders",
      "Review aggregation",
      "Loyalty tiers",
      "Packages & bundles",
      "Priority support",
    ],
    cta: "Start free trial",
    href: "/register/",
    featured: true,
  },
  {
    name: "Team",
    price: "£79",
    period: "/month",
    description: "Multi-staff businesses and studios.",
    features: [
      "Everything in Pro",
      "Up to 10 staff members",
      "Staff calendars",
      "Role permissions",
      "Advanced reporting",
      "Dedicated onboarding",
    ],
    cta: "Start free trial",
    href: "/register/",
    featured: false,
  },
] as const;

export function PricingPreview() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from(headerRef.current, {
        y: 32,
        duration: DURATION.slow,
        ease: "power3.out",
        scrollTrigger: { trigger: headerRef.current, start: "top 88%", once: true },
      });

      if (!cardsRef.current) return;
      const cards = gsap.utils.toArray<HTMLElement>(cardsRef.current.children);
      gsap.from(cards, {
        y: 40,
        duration: DURATION.smooth,
        stagger: STAGGER.base,
        ease: "power3.out",
        scrollTrigger: { trigger: cardsRef.current, start: "top 88%", once: true },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="page-section relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 9rem)", paddingBottom: "clamp(4rem, 8vh, 9rem)" }}
      aria-labelledby="pricing-preview-heading"
    >
      {/* Glow */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 hidden dark:block"
        aria-hidden="true"
      >
        <AmbientGlow color={BRAND.glow.glowColor} bg={BRAND.glow.glowBg} centre={[0.5, 0.4]} radius={[0.8, 0.55]} intensity={0.30} />
      </div>

      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div ref={headerRef} className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Simple pricing
          </p>
          <h2
            id="pricing-preview-heading"
            className="mb-4 font-display text-4xl font-semibold tracking-tight text-(--text-primary) md:text-5xl"
          >
            No surprises, ever
          </h2>
          <p className="text-lg text-(--text-secondary)">
            Every plan starts with a 14-day free trial. Cancel any time.
          </p>
        </div>

        {/* Cards */}
        <ul ref={cardsRef} className="grid gap-6 md:grid-cols-3">
          {TIERS.map((tier) => (
            <li
              key={tier.name}
              className={`relative flex flex-col rounded-2xl border p-7 transition-transform ${
                tier.featured
                  ? "border-(--brand-accent)/40 bg-(--brand-accent)/5 shadow-[0_0_56px_var(--brand-glow)] md:scale-[1.02]"
                  : "border-tint/8 bg-(--bg-elevated)"
              }`}
            >
              {tier.featured && (
                <div className="absolute -top-3.5 left-0 right-0 flex justify-center">
                  <span className="rounded-full bg-(--brand-accent) px-3 py-1 text-xs font-semibold text-(--on-accent) shadow-md">
                    Most popular
                  </span>
                </div>
              )}

              <div className="mb-5 flex flex-col gap-1">
                <h3 className="text-sm font-semibold uppercase tracking-wider text-(--text-tertiary)">
                  {tier.name}
                </h3>
                <div className="flex items-baseline gap-1">
                  <span className="font-display text-3xl font-bold text-(--text-primary)">
                    {tier.price}
                  </span>
                  <span className="text-sm text-(--text-tertiary)">{tier.period}</span>
                </div>
                <p className="text-sm text-(--text-secondary)">{tier.description}</p>
              </div>

              <ul className="mb-7 flex flex-1 flex-col gap-2.5">
                {tier.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5 text-sm text-(--text-secondary)">
                    <Check
                      aria-hidden="true"
                      className="mt-0.5 h-4 w-4 shrink-0 text-(--brand-accent-text)"
                    />
                    {f}
                  </li>
                ))}
              </ul>

              <Link
                href={tier.href}
                className={`inline-flex h-10 w-full items-center justify-center rounded-xl text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent) ${
                  tier.featured
                    ? "bg-(--brand-accent) text-(--on-accent) hover:bg-(--brand-accent-hover)"
                    : "border border-tint/12 text-(--text-primary) hover:border-tint/25 hover:bg-tint/5"
                }`}
              >
                {tier.cta}
              </Link>
            </li>
          ))}
        </ul>

        {/* Full pricing link */}
        <div className="mt-8 text-center">
          <Link
            href="/pricing/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-(--brand-accent-text) hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
          >
            See full feature comparison
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
