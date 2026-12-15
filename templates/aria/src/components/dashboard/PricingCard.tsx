"use client";

import { Check, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { Billing, PLANS } from "./pricing-data";

interface PricingCardProps {
  plan: (typeof PLANS)[number];
  billing: Billing;
}

export function PricingCard({ plan, billing }: PricingCardProps) {
  const price = billing === "monthly" ? plan.monthlyPrice : plan.annualPrice;
  const showAnnualTotal = billing === "annual" && price !== null && price > 0 && plan.annualTotalPrice !== null;

  return (
    <div
      data-recommended={plan.recommended}
      className={`relative flex flex-col rounded-2xl border p-7 md:[&[data-recommended=true]]:scale-[1.02] ${
        plan.recommended
          ? "border-(--brand-accent)/50 bg-gradient-to-b from-(--brand-accent)/10 via-(--bg-surface) to-(--bg-surface) shadow-[0_0_50px_var(--brand-glow)]"
          : "border-(--glass-8) bg-(--bg-surface) shadow-lg shadow-black/25"
      }`}
    >
      {plan.recommended && (
        <div className="pointer-events-none absolute -bottom-6 left-1/2 -translate-x-1/2 h-24 w-2/3 bg-(--brand-accent)/12 blur-[50px] rounded-full -z-10" aria-hidden="true" />
      )}
      {plan.recommended && (
        <div className="absolute -top-3 left-1/2 z-10 -translate-x-1/2">
          <Badge variant="solid" className="px-4 py-1 text-xs font-semibold shadow-[0_0_20px_var(--brand-glow)]">
            <Zap className="mr-1 h-3 w-3" aria-hidden="true" focusable="false" />
            Most popular
          </Badge>
        </div>
      )}

      <div className="mb-6">
        <h2 className="mb-1 text-lg font-semibold">{plan.name}</h2>
        <p className="text-sm text-muted-foreground">{plan.description}</p>
      </div>

      <div className="mb-6">
        <div className="flex items-end gap-1">
          {price === null ? (
            <span className="text-3xl font-bold">Custom</span>
          ) : price === 0 ? (
            <span className="text-3xl font-bold">Free</span>
          ) : (
            <>
              <span className="text-xs text-muted-foreground mb-2">$</span>
              <span className="text-4xl font-bold tabular-nums">{price}</span>
              <span className="mb-1.5 text-sm text-muted-foreground">/mo</span>
              {billing === "annual" && (
                <span className="mb-1.5 ml-2 text-xs text-severity-success font-medium">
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

      <Button variant={plan.ctaVariant} size="lg" className="mb-8 w-full">
        {plan.cta}
      </Button>

      <ul className="flex flex-col gap-3">
        {plan.features.map((f) => (
          <li key={f} className="flex items-start gap-3 text-sm">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-severity-success" aria-hidden="true" focusable="false" />
            <span className="text-foreground/85">{f}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
