/* DEMO_CONTENT */
/*
 * Pricing section: sample plan structure, prices, and feature copy for
 * demonstration. REPLACE every plan name, price, billing-cadence label,
 * feature bullet, and CTA before publishing. Do NOT ship the example
 * monthly/annual prices to production; they are placeholders.
 *
 * Note on model references: feature bullets use neutral capability labels
 * ("Faster model tier", "Higher-quality model tier") rather than real
 * trademarks. If your product is genuinely powered by a specific provider,
 * substitute the real name AND confirm trademark-usage rules with the
 * provider's brand-guidelines page first.
 *
 * See DEMO_CONTENT.md for the complete replacement checklist.
 */
"use client";

/* The billing toggle previously used `motion.div` with a spring transition
   for its knob. A binary 2-state toggle doesn't need true spring physics;
   a CSS `transition-transform` + `translate-x-*` covers the same effect
   with zero JS in the critical path. Reduced-motion is enforced by the
   global `* { transition-duration: 0.01ms !important }` rule under both
   `prefers-reduced-motion: reduce` and `html[data-reduce-motion="true"]`
   in `globals.css`; the explicit `motion-reduce:transition-none` classes
   on the knob/track double-lock the intent for any future reader. */
import { useState } from "react";
import { Check, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { PLANS, type Billing } from "@/components/dashboard/pricing-data";

function PricingCardInner({
  plan,
  billing,
}: {
  plan: (typeof PLANS)[number];
  billing: Billing;
}) {
  const price = billing === "monthly" ? plan.monthlyPrice : plan.annualPrice;
  const showAnnualTotal = billing === "annual" && price !== null && price > 0 && plan.annualTotalPrice !== null;

  return (
    <div
      data-recommended={plan.recommended}
      className={`relative flex h-full flex-col rounded-2xl border p-7 pt-9 animate-enter overflow-visible md:[&[data-recommended=true]]:scale-[1.02] ${
        plan.recommended
          ? "border-(--brand-accent)/50 bg-(--bg-surface) dark:bg-gradient-to-b dark:from-(--brand-surface-gradient-tint) dark:to-(--bg-surface)"
          : "border-(--glass-8) bg-(--bg-surface)"
      }`}
    >
      {/* Glow under recommended card */}
      {plan.recommended && (
        <div className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 h-24 w-2/3 bg-(--brand-accent)/12 blur-[50px] rounded-full -z-10" aria-hidden="true" />
      )}
      {/* Badge rendered outside card via PricingCard wrapper */}

      <div className="mb-6">
        <h3 className="mb-1 text-lg font-semibold text-foreground">{plan.name}</h3>
        <p className="text-sm text-muted-foreground">{plan.description}</p>
      </div>

      {/* Price */}
      <div className="mb-6">
        <div className="flex items-end gap-1">
          {price === null ? (
            <span className="text-3xl font-bold text-foreground">Custom</span>
          ) : price === 0 ? (
            <span className="text-3xl font-bold text-foreground">Free</span>
          ) : (
            <>
              <span className="text-xs text-muted-foreground mb-2">$</span>
              <span className="text-4xl font-bold tabular-nums text-foreground">{price}</span>
              <span className="mb-1.5 text-sm text-muted-foreground">/mo</span>
              {billing === "annual" && (
                <span className="mb-1.5 ml-2 text-xs text-[var(--brand-accent-text)] font-medium">
                  Save 17%
                </span>
              )}
            </>
          )}
        </div>
        {showAnnualTotal && (
          <p className="mt-2 text-xs text-muted-foreground">
            Billed ${plan.annualTotalPrice} annually.
          </p>
        )}
      </div>

      <Button
          variant={plan.ctaVariant}
          size="lg"
          className="mb-8 w-full"
        >
          {plan.cta}
        </Button>

      {/* Features */}
      <ul className="flex flex-col gap-3">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-3 text-sm">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-secondary)]" />
            <span className="text-foreground">{f}</span>
          </li>
        ))}
        {plan.notIncluded.map((f) => (
          <li key={f} className="flex items-start gap-3 text-sm text-muted-foreground">
            <svg className="mt-0.5 h-4 w-4 shrink-0" fill="none" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
              <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            <span>{f}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PricingCard({
  plan,
  billing,
}: {
  plan: (typeof PLANS)[number];
  billing: Billing;
}) {
  const spotlightColor = plan.recommended
    ? "var(--brand-glow-strong)"
    : "var(--brand-glow-subtle)";

  const inner = (
    <SpotlightCard spotlightColor={spotlightColor} className={`rounded-2xl h-full ${plan.recommended ? "shadow-[0_0_50px_var(--brand-glow)]" : "shadow-lg shadow-black/25"}`}>
      <PricingCardInner plan={plan} billing={billing} />
    </SpotlightCard>
  );

  if (plan.recommended) {
    return (
      <div className="relative h-full pt-3">
        {/* Badge positioned above the card, outside all overflow-hidden wrappers */}
        <div className="absolute -top-0 left-1/2 z-20 -translate-x-1/2">
          <Badge variant="solid" className="px-4 py-1 text-xs font-semibold shadow-[0_0_20px_var(--brand-glow)]">
            <Zap className="mr-1 h-3 w-3" />
            <span className="text-xs font-semibold">Most popular</span>
          </Badge>
        </div>
        <div className="h-full transition-shadow duration-300 brand-glow-hover rounded-2xl">
          {/* Static card. The tilt-on-hover reads as a portfolio flourish rather
              than a product affordance, and it fought the brand-glow hover that
              already signals interactivity on this wrapper. */}
          <div className="h-full">{inner}</div>
        </div>
      </div>
    );
  }

  return inner;
}

export function Pricing() {
  const [billing, setBilling] = useState<Billing>("monthly");

  return (
    <section id="pricing" className="page-section relative px-6" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-5xl">
        {/* Header */}
        <div className="mx-auto max-w-2xl text-center animate-enter" style={{ marginBottom: 'clamp(2rem, 4vh, 4rem)' }}>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
            Simple pricing
          </p>
          <h2 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Start free. Scale when ready.
          </h2>
          <p className="text-muted-foreground text-lg">
            No credit card required. Cancel anytime.
          </p>
        </div>

        {/* Billing toggle */}
        <div className="relative z-10 mb-10 flex items-center justify-center gap-3">
          <span className={`text-sm ${billing === "monthly" ? "text-foreground" : "text-muted-foreground"}`}>
            Monthly
          </span>
          <button
            type="button"
            onClick={() => setBilling((b) => (b === "monthly" ? "annual" : "monthly"))}
            className="relative flex min-h-11 min-w-14 items-center justify-center"
            role="switch"
            aria-checked={billing === "annual"}
            aria-label="Toggle billing period"
          >
            <div className="relative h-8 w-14 rounded-full border border-(--glass-15) bg-(--glass-8) transition-colors hover:bg-(--glass-12) motion-reduce:transition-none">
              <div
                className="h-5 w-5 rounded-full bg-(--brand-accent) mt-[3px] transition-transform duration-200 ease-out motion-reduce:transition-none"
                style={{ transform: `translateX(${billing === "monthly" ? 3 : 31}px)` }}
              />
            </div>
          </button>
          <span className={`text-sm ${billing === "annual" ? "text-foreground" : "text-muted-foreground"}`}>
            Annual
            <span className="ml-1.5 inline-block rounded-full bg-(--brand-accent)/15 px-1.5 py-0.5 text-xs font-semibold text-[var(--brand-accent-text)]">
              Save 17%
            </span>
          </span>
        </div>

        {/* Plan cards */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3 items-stretch">
          {PLANS.map((plan) => (
            <PricingCard key={plan.name} plan={plan} billing={billing} />
          ))}
        </div>
      </div>
    </section>
  );
}
