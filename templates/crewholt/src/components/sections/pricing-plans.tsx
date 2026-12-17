"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollReveal } from "@/components/ui/scroll-reveal";

interface Plan {
  name: string;
  /** Numeric monthly price (in USD per employee). "Custom" for bespoke. */
  monthly: number | "Custom";
  /** Numeric annual-bill price (in USD per employee per month, billed annually). */
  annual: number | "Custom";
  desc: string;
  badge: string | null;
  highlight: boolean;
  features: readonly string[];
}

const PLANS: readonly Plan[] = [
  {
    name: "Starter",
    monthly: 6,
    annual: 5,
    desc: "Perfect for small teams getting off spreadsheets and into a proper system.",
    badge: null,
    highlight: false,
    features: [
      "Up to 50 employees",
      "People directory & profiles",
      "Leave management",
      "Basic onboarding checklists",
      "Org chart viewer",
      "Mobile app",
      "Email support",
    ],
  },
  {
    name: "Growth",
    monthly: 12,
    annual: 10,
    desc: "For scaling companies that need full HR visibility and automation.",
    badge: "Most popular",
    highlight: true,
    features: [
      "Unlimited employees",
      "Everything in Starter",
      "Performance review cycles",
      "Recruitment kanban board",
      "Team chat alerts",
      "Calendar and directory sync",
      "Advanced reporting",
      "API access",
      "Priority support",
    ],
  },
  {
    name: "Enterprise",
    monthly: "Custom",
    annual: "Custom",
    desc: "Tailored solutions for large organisations with complex requirements.",
    badge: null,
    highlight: false,
    features: [
      "Everything in Growth",
      "SSO / SAML 2.0",
      "Custom onboarding workflows",
      "HRIS data migration support",
      "Custom integrations & webhooks",
      "Dedicated Customer Success",
      "Uptime SLA",
      "Audit logs & compliance",
      "Training & enablement",
    ],
  },
] as const;

// Plan-name list duplicated for the server-side comparison table header
// because exporting an array across the client/server boundary from a
// "use client" module is not safe (it serializes as `{}` on the server).
// Pricing page imports PLAN_NAMES from a tiny server-safe module instead.

export function PricingPlans() {
  const [annual, setAnnual] = useState(false);

  return (
    <>
      {/* Billing toggle */}
      <div
        className="mb-10 flex items-center justify-center gap-3"
        role="group"
        aria-label="Billing period"
      >
        <button
          type="button"
          onClick={() => setAnnual(false)}
          aria-pressed={!annual}
          className={`min-h-11 rounded-md px-4 text-sm font-medium transition-colors ${
            !annual
              ? "bg-(--brand-rose) text-(--bg-deep)"
              : "text-(--text-secondary) hover:text-(--text-primary)"
          }`}
        >
          Monthly
        </button>
        <button
          type="button"
          onClick={() => setAnnual(true)}
          aria-pressed={annual}
          className={`min-h-11 rounded-md px-4 text-sm font-medium transition-colors inline-flex items-center gap-2 ${
            annual
              ? "bg-(--brand-rose) text-(--bg-deep)"
              : "text-(--text-secondary) hover:text-(--text-primary)"
          }`}
        >
          Annual
          <span
            className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
              annual
                ? "bg-(--bg-deep)/20 text-(--bg-deep)"
                : "bg-severity-success/10 text-severity-success"
            }`}
          >
            Save 17%
          </span>
        </button>
      </div>

      <ScrollReveal
        staggerClass="sr-plan"
        className="grid grid-cols-1 gap-6 sm:grid-cols-3 items-start mb-20"
      >
        {PLANS.map((plan) => {
          const price = annual ? plan.annual : plan.monthly;
          return (
            <div
              key={plan.name}
              className={
                plan.highlight
                  ? "panel ring-indigo relative shadow-xl shadow-(--brand-rose)/10 md:scale-[1.02]"
                  : "panel"
              }
            >
              {plan.badge && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <Badge variant="rose" className="shadow-sm">
                    {plan.badge}
                  </Badge>
                </div>
              )}
              <div className="p-7">
                <h2 className="font-semibold text-(--text-primary) text-base">
                  {plan.name}
                </h2>
                <div className="mt-3 flex items-end gap-1">
                  {price === "Custom" ? (
                    <span
                      className="font-bold text-(--text-primary)"
                      style={{ fontSize: "var(--step-3)" }}
                    >
                      Custom
                    </span>
                  ) : (
                    <>
                      <span className="text-(--text-secondary) text-lg leading-none mb-1">
                        $
                      </span>
                      <span
                        className="font-bold text-(--text-primary) leading-none tabular-nums"
                        style={{ fontSize: "var(--step-3)" }}
                      >
                        {price}
                      </span>
                    </>
                  )}
                </div>
                <p className="text-xs text-(--text-tertiary) mt-0.5">
                  {price === "Custom"
                    ? "annual contract"
                    : annual
                    ? "per employee / mo · billed annually"
                    : "per employee / month"}
                </p>
                <p className="mt-3 text-sm text-(--text-secondary)">
                  {plan.desc}
                </p>

                <Button
                  variant={plan.highlight ? "default" : "secondary"}
                  className="mt-5 w-full"
                  asChild
                >
                  <Link
                    href={plan.name === "Enterprise" ? "/contact/" : "/register/"}
                  >
                    {plan.name === "Enterprise"
                      ? "Talk to sales"
                      : "Get started free"}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>

                <ul className="mt-6 space-y-2.5">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2 text-sm text-(--text-secondary)"
                    >
                      <Check
                        className="h-4 w-4 text-(--status-active) shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          );
        })}
      </ScrollReveal>
    </>
  );
}

