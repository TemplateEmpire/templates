import type { Metadata } from "next";
import {
  Heart,
  Smile,
  Eye,
  PiggyBank,
  Shield,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { HEADCOUNT, benefitPlans } from "@/lib/mock-data";

export const metadata: Metadata = { title: "Benefits" };

const CATEGORY_ICON: Record<string, LucideIcon> = {
  health: Heart,
  dental: Smile,
  vision: Eye,
  retirement: PiggyBank,
  life: Shield,
  wellness: Sparkles,
};

const CATEGORY_COLOR: Record<string, string> = {
  health: "var(--glow-accent-medium)",
  dental: "var(--viz-green-tint-12)",
  vision: "var(--viz-indigo-tint-12)",
  retirement: "var(--viz-amber-tint-12)",
  life: "var(--viz-red-tint-12)",
  wellness: "var(--viz-coral-tint-12)",
};

function formatCurrency(amount: number): string {
  return amount === 0
    ? "Employer match"
    : new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD",
        minimumFractionDigits: 0,
      }).format(amount);
}

export default function BenefitsPage() {
  const totalEnrolled = benefitPlans.reduce((sum, p) => sum + p.enrolled, 0);
  const totalMonthlyCost = benefitPlans
    .filter((p) => p.monthlyCost > 0)
    .reduce((sum, p) => sum + p.monthlyCost * p.enrolled, 0);

  return (
    <div className="p-6 max-w-5xl">
      <div className="mb-8">
        <h1
          className="font-bold text-(--text-primary)"
          style={{ fontSize: "var(--step-3)" }}
        >
          Benefits Administration
        </h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Manage health, dental, vision, retirement, and wellness plans.
        </p>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 mb-8">
        <div className="panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-1">
            Active Plans
          </p>
          <p className="text-2xl font-bold text-(--text-primary)">
            {benefitPlans.length}
          </p>
        </div>
        <div className="panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-1">
            Total Enrollments
          </p>
          <p className="text-2xl font-bold text-(--text-primary)">
            {totalEnrolled.toLocaleString("en-US")}
          </p>
        </div>
        <div className="panel p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-1">
            Monthly Cost (est.)
          </p>
          <p className="text-2xl font-bold text-(--text-primary)">
            {formatCurrency(totalMonthlyCost)}
          </p>
        </div>
      </div>

      {/* Plans grid */}
      <section aria-labelledby="plans-heading">
        <h2
          id="plans-heading"
          className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-3"
        >
          Benefit Plans
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {benefitPlans.map((plan) => {
            const Icon = CATEGORY_ICON[plan.category];
            return (
            <div key={plan.id} className="panel p-5">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-(--text-primary)"
                    style={{ background: CATEGORY_COLOR[plan.category] ?? "var(--bg-elevated)" }}
                    aria-hidden="true"
                  >
                    {Icon ? <Icon className="h-4 w-4 text-(--text-primary)" /> : null}
                  </span>
                  <div>
                    <h3 className="font-semibold text-sm text-(--text-primary)">
                      {plan.name}
                    </h3>
                    <p className="text-xs text-(--text-tertiary)">
                      {plan.provider}
                    </p>
                  </div>
                </div>
                <Badge
                  variant={plan.status === "active" ? "active" : "pending"}
                  className="capitalize shrink-0"
                >
                  {plan.status.replace("-", " ")}
                </Badge>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-(--text-secondary)">
                  {plan.enrolled} enrolled
                </span>
                <span className="font-medium text-(--text-primary)">
                  {formatCurrency(plan.monthlyCost)}/mo
                </span>
              </div>
              {/* Enrollment bar */}
              <div
                className="mt-3 h-1.5 rounded-full bg-(--bg-elevated) overflow-hidden"
                role="progressbar"
                aria-valuenow={Math.round((plan.enrolled / HEADCOUNT) * 100)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`${Math.round((plan.enrolled / HEADCOUNT) * 100)}% enrolled`}
              >
                <div
                  className="h-full rounded-full bg-(--brand-rose) transition-all duration-700"
                  style={{ width: `${Math.min(100, (plan.enrolled / HEADCOUNT) * 100)}%` }}
                />
              </div>
            </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
