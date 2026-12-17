import type { Metadata } from "next";
import Link from "next/link";
import { Check } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PageEntrance } from "@/components/ui/page-entrance";
import { PricingPlans } from "@/components/sections/pricing-plans";

const PLAN_NAMES = ["Starter", "Growth", "Enterprise"] as const;

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple, transparent per-employee pricing. No base fees, no surprises. Scales with your team.",
};

const COMPARE_ROWS = [
  { label: "Employees", starter: "Up to 50", growth: "Unlimited", enterprise: "Unlimited" },
  { label: "People directory", starter: true, growth: true, enterprise: true },
  { label: "Leave management", starter: true, growth: true, enterprise: true },
  { label: "Org chart", starter: true, growth: true, enterprise: true },
  { label: "Performance reviews", starter: false, growth: true, enterprise: true },
  { label: "Recruitment pipeline", starter: false, growth: true, enterprise: true },
  { label: "Integrations", starter: false, growth: true, enterprise: true },
  { label: "SSO / SAML", starter: false, growth: false, enterprise: true },
  { label: "Dedicated CSM", starter: false, growth: false, enterprise: true },
] as const;

export default function PricingPage() {
  return (
    <SiteShell>
      <div className="pt-28 pb-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          {/* Header */}
          <PageEntrance className="text-center mb-16">
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-5)" }}
            >
              Simple, per-employee pricing
            </h1>
            <p
              className="mt-4 text-(--text-secondary) max-w-lg mx-auto"
              style={{ fontSize: "var(--step-1)" }}
            >
              No base fees. No hidden extras. One number that grows with your
              team.
            </p>
          </PageEntrance>

          {/* Plans (with monthly / annual toggle) */}
          <PricingPlans />

          {/* Comparison table */}
          <ScrollReveal className="mt-8">
            <h2
              className="font-bold text-(--text-primary) text-center mb-8"
              style={{ fontSize: "var(--step-2)" }}
            >
              Compare plans
            </h2>
            <div className="panel overflow-hidden">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-(--border-default)">
                    <th className="text-left px-5 py-3 text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) w-1/3">
                      Feature
                    </th>
                    {PLAN_NAMES.map((name) => (
                      <th
                        key={name}
                        className="px-4 py-3 text-center text-sm font-semibold text-(--text-primary)"
                      >
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {COMPARE_ROWS.map((row, i) => (
                    <tr
                      key={row.label}
                      className={
                        i % 2 === 0
                          ? "border-b border-(--border-default)"
                          : "bg-(--bg-elevated) border-b border-(--border-default)"
                      }
                    >
                      <td className="px-5 py-3 text-sm text-(--text-secondary)">{row.label}</td>
                      {[row.starter, row.growth, row.enterprise].map((val, j) => (
                        <td key={j} className="px-4 py-3 text-center">
                          {typeof val === "boolean" ? (
                            val ? (
                              <Check
                                className="h-4 w-4 text-(--status-active) mx-auto"
                                aria-label="Included"
                              />
                            ) : (
                              <span className="block text-(--text-tertiary) text-lg" aria-label="Not included">–</span>
                            )
                          ) : (
                            <span className="text-sm text-(--text-secondary)">{val}</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </ScrollReveal>

          {/* FAQ note */}
          <p className="mt-10 text-center text-sm text-(--text-secondary)">
            Questions?{" "}
            <Link href="/contact/" className="text-(--brand-rose) underline underline-offset-4">
              Talk to our team
            </Link>
            . We reply within one working day.
          </p>
        </div>
      </div>
    </SiteShell>
  );
}
