"use client";

import { useId, useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Check, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PRICING_TIERS } from "@/lib/site";
import { cn } from "@/lib/utils";

/*
 * Pricing selector.
 *
 * Model 1 (per-vehicle): the default three-tier card layout — $29/vehicle/mo.
 * Model 2 (per-order):   flat platform fee + $/order on a descending scale;
 * suits marketplace-style operators whose order count dominates their cost more
 * than vehicle count.
 *
 * The segmented toggle uses Motion `layoutId` to morph the active pill — same
 * pattern as PricingPreview on the home page.
 */

type BillingMode = "per-vehicle" | "per-order";

interface PerOrderTier {
  id: string;
  name: string;
  flat: number;
  perOrder: number;
  minOrders: number;
  description: string;
  features: string[];
  cta: string;
  highlighted: boolean;
}

const PER_ORDER_TIERS: PerOrderTier[] = [
  {
    id: "po-launch",
    name: "Launch",
    flat: 0,
    perOrder: 0.15,
    minOrders: 0,
    description: "Pay only per order. Great for seasonal or pilot operations.",
    features: [
      "Unlimited vehicles",
      "Per-order pricing from day 1",
      "Live GPS tracking",
      "Customer tracking page",
      "Email support",
    ],
    cta: "Start free",
    highlighted: false,
  },
  {
    id: "po-scale",
    name: "Scale",
    flat: 150,
    perOrder: 0.08,
    minOrders: 2000,
    description: "For high-volume operators past 2,000 orders / month.",
    features: [
      "Everything in Launch",
      "Smart route optimisation",
      "Warehouse inventory",
      "Custom alert rules",
      "API access",
      "Priority support",
    ],
    cta: "Start 14-day trial",
    highlighted: true,
  },
  {
    id: "po-enterprise",
    name: "Enterprise",
    flat: 599,
    perOrder: 0.03,
    minOrders: 10000,
    description: "For 10,000+ orders / month with multi-depot and SLA needs.",
    features: [
      "Everything in Scale",
      "Dedicated account manager",
      "Multi-depot support",
      "Custom SLA reporting",
      "White-label option",
      "24/7 phone support",
    ],
    cta: "Contact sales",
    highlighted: false,
  },
];

export function PricingSelector() {
  const [mode, setMode] = useState<BillingMode>("per-vehicle");
  const [orders, setOrders] = useState(5000);
  const rangeId = useId();

  return (
    <div>
      {/* ── Billing-mode segmented toggle ───────────────────────────── */}
      <div className="mb-10 flex justify-center">
        <div
          role="tablist"
          aria-label="Billing model"
          className="relative inline-flex items-center gap-1 rounded-full border border-[var(--border-default)] bg-[var(--bg-surface)] p-1"
        >
          {(
            [
              { id: "per-vehicle" as const, label: "Per vehicle" },
              { id: "per-order" as const, label: "Per order" },
            ]
          ).map((opt) => {
            const active = mode === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls={`pricing-${opt.id}`}
                onClick={() => setMode(opt.id)}
                className={`relative z-10 rounded-full px-5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] ${
                  active
                    ? "text-[var(--accent-foreground)]"
                    : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="pricing-pill"
                    className="absolute inset-0 -z-10 rounded-full bg-[var(--accent)]"
                    transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    aria-hidden="true"
                  />
                )}
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Per-vehicle tiers ───────────────────────────────────────── */}
      {mode === "per-vehicle" && (
        <div id="pricing-per-vehicle" className="grid gap-6 md:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <div
              key={tier.id}
              className={cn(
                "relative flex flex-col rounded-2xl border p-7",
                tier.highlighted
                  ? "border-[var(--accent)]/50 bg-[var(--accent-subtle)] shadow-[0_0_40px_var(--accent-glow)]"
                  : "border-[var(--border-default)] bg-[var(--bg-surface)]",
              )}
            >
              {tier.highlighted && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge variant="blue" className="flex items-center gap-1">
                    <Zap className="size-3" aria-hidden="true" />
                    Most popular
                  </Badge>
                </div>
              )}

              <div className="mb-6">
                <h2
                  className="mb-2 font-bold text-[var(--text-primary)]"
                  style={{ fontSize: "var(--fs-xl)" }}
                >
                  {tier.name}
                </h2>
                <div className="mb-2 flex items-baseline gap-1">
                  <span
                    className="font-bold text-[var(--text-primary)]"
                    style={{ fontSize: "var(--fs-4xl)" }}
                  >
                    {tier.price}
                  </span>
                  {tier.period && (
                    <span className="text-sm text-[var(--text-tertiary)]">
                      {tier.period}
                    </span>
                  )}
                </div>
                <p className="text-sm text-[var(--text-secondary)]">
                  {tier.description}
                </p>
              </div>

              <ul className="mb-7 flex-1 space-y-3">
                {tier.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2.5 text-sm">
                    <Check
                      className="mt-0.5 size-4 shrink-0 text-[var(--stock-healthy)]"
                      aria-hidden="true"
                    />
                    <span className="text-[var(--text-secondary)]">{feat}</span>
                  </li>
                ))}
              </ul>

              <Button variant={tier.highlighted ? "default" : "secondary"} asChild>
                <Link href="/register/">
                  {tier.cta}
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* ── Per-order tiers + calculator ────────────────────────────── */}
      {mode === "per-order" && (
        <div id="pricing-per-order" className="space-y-10">
          <OrdersCalculator
            rangeId={rangeId}
            orders={orders}
            onOrdersChange={setOrders}
          />

          <div className="grid gap-6 md:grid-cols-3">
            {PER_ORDER_TIERS.map((tier) => {
              const ordersForTier = Math.max(orders, tier.minOrders);
              const monthly = tier.flat + ordersForTier * tier.perOrder;
              return (
                <div
                  key={tier.id}
                  className={cn(
                    "relative flex flex-col rounded-2xl border p-7",
                    tier.highlighted
                      ? "border-[var(--accent)]/50 bg-[var(--accent-subtle)] shadow-[0_0_40px_var(--accent-glow)]"
                      : "border-[var(--border-default)] bg-[var(--bg-surface)]",
                  )}
                >
                  {tier.highlighted && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge variant="blue" className="flex items-center gap-1">
                        <Zap className="size-3" aria-hidden="true" />
                        Recommended
                      </Badge>
                    </div>
                  )}

                  <div className="mb-6">
                    <h2
                      className="mb-2 font-bold text-[var(--text-primary)]"
                      style={{ fontSize: "var(--fs-xl)" }}
                    >
                      {tier.name}
                    </h2>
                    <div className="mb-1 flex items-baseline gap-1.5">
                      <span className="font-mono text-xs text-[var(--text-tertiary)]">
                        ${tier.flat}/mo flat + ${tier.perOrder.toFixed(2)}/order
                      </span>
                    </div>
                    <div className="mb-2 flex items-baseline gap-1">
                      <span
                        className="font-bold text-[var(--text-primary)]"
                        style={{ fontSize: "var(--fs-4xl)" }}
                      >
                        ${monthly.toLocaleString("en-US", { maximumFractionDigits: 0 })}
                      </span>
                      <span className="text-sm text-[var(--text-tertiary)]">
                        / mo est.
                      </span>
                    </div>
                    {tier.minOrders > 0 && orders < tier.minOrders && (
                      <p className="mt-1 text-[11px] text-[var(--text-tertiary)]">
                        Priced at {tier.minOrders.toLocaleString("en-US")} min orders.
                      </p>
                    )}
                    <p className="mt-2 text-sm text-[var(--text-secondary)]">
                      {tier.description}
                    </p>
                  </div>

                  <ul className="mb-7 flex-1 space-y-3">
                    {tier.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2.5 text-sm">
                        <Check
                          className="mt-0.5 size-4 shrink-0 text-[var(--stock-healthy)]"
                          aria-hidden="true"
                        />
                        <span className="text-[var(--text-secondary)]">{feat}</span>
                      </li>
                    ))}
                  </ul>

                  <Button variant={tier.highlighted ? "default" : "secondary"} asChild>
                    <Link href="/register/">
                      {tier.cta}
                      <ArrowRight className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              );
            })}
          </div>

          <p className="mx-auto max-w-2xl text-center text-xs text-[var(--text-tertiary)]">
            No per-vehicle fees. Pay only for the orders you actually fulfil.
            Cancel anytime. Estimate based on your slider above.
          </p>
        </div>
      )}
    </div>
  );
}

/* ── Orders calculator ───────────────────────────────────────────── */
interface CalcProps {
  rangeId: string;
  orders: number;
  onOrdersChange: (v: number) => void;
}

function OrdersCalculator({ rangeId, orders, onOrdersChange }: CalcProps) {
  const bestTier = useMemo(() => {
    let best = PER_ORDER_TIERS[0];
    let bestCost = Infinity;
    for (const t of PER_ORDER_TIERS) {
      const effective = Math.max(orders, t.minOrders);
      const cost = t.flat + effective * t.perOrder;
      if (cost < bestCost) {
        best = t;
        bestCost = cost;
      }
    }
    return { tier: best, cost: bestCost };
  }, [orders]);

  return (
    <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
      <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <label
            htmlFor={rangeId}
            className="block text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]"
          >
            Orders per month
          </label>
          <p
            className="mt-1 font-bold text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-2xl)" }}
          >
            {orders.toLocaleString("en-US")}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs text-[var(--text-tertiary)]">Best fit</p>
          <p className="text-sm font-semibold text-[var(--accent-text)]">
            {bestTier.tier.name} · ~${bestTier.cost.toLocaleString("en-US", { maximumFractionDigits: 0 })}/mo
          </p>
        </div>
      </div>
      <input
        id={rangeId}
        type="range"
        min={100}
        max={50000}
        step={100}
        value={orders}
        onChange={(e) => onOrdersChange(Number(e.target.value))}
        className="mt-4 w-full accent-[var(--accent)]"
        aria-label="Orders per month"
      />
      <div className="mt-2 flex justify-between font-mono text-[10px] text-[var(--text-tertiary)]">
        <span>100</span>
        <span>10k</span>
        <span>25k</span>
        <span>50k</span>
      </div>
    </div>
  );
}
