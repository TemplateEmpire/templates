"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PRICING_TIERS } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

type BillingCycle = "monthly" | "annual";

interface PricingCardsProps {
  /** Visual variant — `teaser` matches the homepage pricing-teaser sizing; `full` matches /pricing/. */
  readonly variant?: "teaser" | "full";
}

/**
 * Monthly / annual billing toggle plus three pricing cards.
 * Annual cycle applies a 20% discount (matches the pricing FAQ copy).
 */
export function PricingCards({ variant = "full" }: PricingCardsProps) {
  const [cycle, setCycle] = useState<BillingCycle>("monthly");

  return (
    <div>
      <BillingToggle cycle={cycle} onChange={setCycle} />

      <div className="mx-auto max-w-5xl grid grid-cols-1 md:grid-cols-3 gap-6">
        {PRICING_TIERS.map((tier) => {
          const monthlyPrice = tier.price;
          const annualPriceMonthly = Math.round(tier.price * 0.8);
          const shownPrice = cycle === "annual" ? annualPriceMonthly : monthlyPrice;
          const periodLabel = cycle === "annual" ? "per month, billed annually" : tier.period;

          return (
            <div
              key={tier.id}
              className={cn(
                "relative flex flex-col rounded-2xl border p-6 transition-transform",
                tier.highlighted && "md:scale-[1.03] md:-translate-y-2"
              )}
              style={{
                background: tier.highlighted ? "var(--bg-elevated)" : "var(--bg-surface)",
                borderColor: tier.highlighted ? "var(--brand-accent)" : "var(--scrim-white-08)",
                boxShadow: tier.highlighted ? "0 0 40px var(--brand-accent-glow)" : undefined,
              }}
            >
              {tier.highlighted && (
                <div className="absolute -top-3 left-0 right-0 flex justify-center">
                  <Badge className="border-transparent bg-[var(--brand-accent)] text-[var(--on-accent)] shadow-sm">Most Popular</Badge>
                </div>
              )}

              <div className="mb-6">
                <h3
                  className={cn(
                    "font-semibold mb-1",
                    variant === "teaser" ? "text-base" : "text-lg"
                  )}
                  style={{ color: "var(--text-primary)" }}
                >
                  {tier.name}
                </h3>
                <p
                  className={cn("mb-4", variant === "teaser" ? "text-xs" : "text-sm")}
                  style={{ color: "var(--text-secondary)" }}
                >
                  {tier.description}
                </p>
                <div className="flex items-end gap-1.5">
                  <span
                    className={cn(
                      "font-display font-bold tabular-nums",
                      variant === "teaser" ? "text-4xl" : "text-5xl"
                    )}
                    style={{ color: "var(--text-primary)" }}
                  >
                    ${shownPrice}
                  </span>
                  <span
                    className={cn(
                      variant === "teaser" ? "text-sm pb-1.5" : "text-sm pb-2"
                    )}
                    style={{ color: "var(--text-secondary)" }}
                  >
                    {periodLabel}
                  </span>
                </div>
                <p
                  className="mt-2 text-xs font-medium"
                  style={{ color: "var(--brand-accent-text)" }}
                >
                  {tier.listingLimit}
                </p>
              </div>

              <ul
                className={cn(
                  "space-y-2.5 flex-1",
                  variant === "teaser" ? "mb-6" : "mb-8"
                )}
              >
                {tier.features.map((f) => (
                  <li
                    key={f}
                    className="flex items-start gap-2.5 text-sm"
                    style={{ color: "var(--text-secondary)" }}
                  >
                    <Check
                      size={14}
                      className="mt-0.5 shrink-0"
                      style={{ color: "var(--status-active-text)" }}
                      aria-hidden="true"
                    />
                    {f}
                  </li>
                ))}
              </ul>

              <Link href={tier.id === "brokerage" ? "/about/#contact" : "/register/"}>
                <Button
                  variant={tier.highlighted ? "default" : "outline"}
                  className="w-full"
                  size={variant === "teaser" ? "sm" : undefined}
                >
                  {tier.cta}
                  {variant === "full" && <ArrowRight size={15} />}
                </Button>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface BillingToggleProps {
  readonly cycle: BillingCycle;
  readonly onChange: (cycle: BillingCycle) => void;
}

function BillingToggle({ cycle, onChange }: BillingToggleProps) {
  return (
    <div className="mb-10 flex items-center justify-center">
      <div
        role="group"
        aria-label="Billing cycle"
        className="inline-flex items-center gap-1 rounded-full border p-1"
        style={{
          background: "var(--bg-surface)",
          borderColor: "var(--scrim-white-08)",
        }}
      >
        <ToggleButton
          active={cycle === "monthly"}
          onClick={() => onChange("monthly")}
          label="Monthly"
        />
        <ToggleButton
          active={cycle === "annual"}
          onClick={() => onChange("annual")}
          label="Annual"
          badge="Save 20%"
        />
      </div>
    </div>
  );
}

interface ToggleButtonProps {
  readonly active: boolean;
  readonly onClick: () => void;
  readonly label: string;
  readonly badge?: string;
}

function ToggleButton({ active, onClick, label, badge }: ToggleButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className="relative inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-medium transition-colors"
      style={{
        background: active ? "var(--brand-accent)" : "transparent",
        color: active ? "var(--on-accent)" : "var(--text-secondary)",
      }}
    >
      {label}
      {badge && (
        <span
          className="rounded-full px-1.5 py-0.5 text-[10px] font-semibold tracking-wide"
          style={{
            background: active ? "var(--on-accent)" : "var(--brand-accent-subtle)",
            color: active ? "var(--brand-accent)" : "var(--brand-accent-text)",
          }}
        >
          {badge}
        </span>
      )}
    </button>
  );
}
