/* DEMO_CONTENT */
/*
 * Pricing tiers, quotas, comparison data, and product positioning are
 * illustrative. Replace with your verified commercial offer before publishing.
 */
"use client";

/* Pricing-page billing toggle: previously used `motion.span` with a spring
   transition. A binary 2-state toggle doesn't need true spring physics.
   A CSS `transition-transform` + `translate-x-*` covers the same effect
   with zero JS in the critical path. Reduced-motion is handled by the
   global `* { transition-duration: 0.01ms !important }` rule under both
   `prefers-reduced-motion: reduce` and `html[data-reduce-motion="true"]`
   in `globals.css`; the explicit `motion-reduce:transition-none` classes
   on the knob/track below double-lock the intent for any future reader. */
import { useState } from "react";
import Link from "next/link";
import { HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Faq } from "@/components/sections/faq";
import { PLANS } from "@/components/dashboard/pricing-data";
import type { Billing } from "@/components/dashboard/pricing-data";
import { PricingCard } from "@/components/dashboard/PricingCard";
import { PricingComparisonTable } from "@/components/dashboard/PricingComparisonTable";

export default function PricingPage() {
  const [billing, setBilling] = useState<Billing>("monthly");

  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

      <section className="relative px-6 pt-32 pb-20">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute inset-0 opacity-[0.02]" style={{
            backgroundImage: "linear-gradient(var(--brand-accent) 1px, transparent 1px), linear-gradient(90deg, var(--brand-accent) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }} />
        </div>

        <div className="mx-auto max-w-5xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">Pricing</p>
            <h1 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-6xl">Simple, transparent pricing</h1>
            <p className="text-muted-foreground text-lg">Start free, scale when you&apos;re ready. No hidden platform fees; applicable taxes are shown before checkout.</p>
          </div>

          {/* Billing toggle */}
          <div className="mx-auto mb-14 flex items-center justify-center gap-3">
            <span className={`text-sm transition-colors ${billing === "monthly" ? "text-foreground" : "text-muted-foreground"}`}>Monthly</span>
            <button
              type="button"
              onClick={() => setBilling(billing === "monthly" ? "annual" : "monthly")}
              className="relative flex min-h-11 min-w-11 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
              role="switch"
              aria-checked={billing === "annual"}
              aria-label="Toggle billing"
            >
              <span className={`relative h-7 w-12 rounded-full transition-colors motion-reduce:transition-none ${billing === "annual" ? "bg-(--brand-accent)" : "bg-(--glass-10)"}`} aria-hidden="true">
                <span
                  className="absolute top-1 left-1 h-5 w-5 rounded-full bg-(--toggle-knob) transition-transform duration-200 ease-out motion-reduce:transition-none"
                  style={{ transform: `translateX(${billing === "annual" ? 20 : 0}px)` }}
                />
              </span>
            </button>
            <span className={`text-sm transition-colors ${billing === "annual" ? "text-foreground" : "text-muted-foreground"}`}>
              Annual <span className="text-severity-success text-xs font-medium ml-1">Save 17%</span>
            </span>
          </div>

          {/* Cards */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {PLANS.map((plan) => (
              <PricingCard key={plan.name} plan={plan} billing={billing} />
            ))}
          </div>
        </div>
      </section>

      <PricingComparisonTable />

      {/* Enterprise CTA */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-3xl rounded-2xl border border-(--glass-8) bg-gradient-to-r from-(--brand-accent)/10 via-(--bg-surface) to-(--bg-surface) p-10 text-center animate-enter">
          <HelpCircle className="mx-auto mb-4 h-8 w-8 text-(--brand-accent-text)" aria-hidden="true" focusable="false" />
          <h3 className="mb-2 text-2xl font-semibold">Need a custom plan?</h3>
          <p className="mb-6 text-muted-foreground">Enterprise teams get custom models, dedicated support, and flexible billing. Let&apos;s build the right plan for your team.</p>
          <Button asChild size="lg">
            <Link href="/contact/">Contact sales</Link>
          </Button>
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <Faq />
      </main>
      <Footer />
    </>
  );
}
