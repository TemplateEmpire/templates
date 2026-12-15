/* DEMO_CONTENT
 * This page contains sample pricing UI for demonstration purposes.
 * Replace plans, prices, and features with your own before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState } from "react";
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
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      <section className="relative px-6 pt-32 pb-20">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="absolute inset-0 opacity-[0.02]" style={{
            backgroundImage: "linear-gradient(var(--brand-accent) 1px, transparent 1px), linear-gradient(90deg, var(--brand-accent) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }} />
        </div>

        <div className="mx-auto max-w-5xl">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <p className="mb-4 font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">Pricing</p>
            <h1 className="mb-4 font-display text-4xl font-semibold tracking-tight md:text-6xl">From scrim night to championship final</h1>
            <p className="text-muted-foreground text-lg">Three tiers tuned to scale: free forever for community organisers, full-platform trial for the rest. Cancel anytime.</p>
          </div>

          {/* Billing toggle */}
          <div className="mx-auto mb-14 flex items-center justify-center gap-3">
            <span className={`text-sm transition-colors ${billing === "monthly" ? "text-foreground" : "text-muted-foreground"}`}>Monthly</span>
            <button
              onClick={() => setBilling(billing === "monthly" ? "annual" : "monthly")}
              className={`relative h-7 w-12 rounded-full transition-colors ${billing === "annual" ? "bg-(--brand-accent)" : "bg-white/10"}`}
              aria-label="Toggle billing"
            >
              <div
                className="absolute top-1 left-1 h-5 w-5 rounded-full bg-white transition-transform duration-200"
                style={{ transform: billing === "annual" ? "translateX(20px)" : "translateX(0)" }}
              />
            </button>
            <span className={`text-sm transition-colors ${billing === "annual" ? "text-foreground" : "text-muted-foreground"}`}>
              Annual <span className="text-[var(--severity-success)] text-xs font-medium ml-1">Save 17%</span>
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
        <div className="mx-auto max-w-3xl rounded-2xl border border-white/8 bg-gradient-to-r from-(--brand-accent)/10 via-(--bg-surface) to-(--bg-surface) p-10 text-center animate-enter">
          <HelpCircle className="mx-auto mb-4 h-8 w-8 text-(--brand-accent)" />
          <h3 className="mb-2 font-display text-2xl font-semibold">Running a major circuit?</h3>
          <p className="mb-6 text-muted-foreground">Pro leagues, esports orgs, and international circuits get custom contracts, white-label streaming, dedicated CSM, and 99.9% SLA. Let&apos;s build the right setup for your league.</p>
          <Button size="lg">Talk to sales</Button>
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <Faq />
      <Footer />
    </main>
  );
}
