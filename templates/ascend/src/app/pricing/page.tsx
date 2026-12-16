import type { Metadata } from "next";
import Link from "next/link";
import { Check, ArrowRight, HelpCircle } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarBorder } from "@/components/ui/star-border";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple, transparent pricing for teams of all sizes. Start free for 14 days.",
};

const plans = [
  {
    id: "starter",
    name: "Starter",
    price: "$8",
    period: "/user/mo",
    annualNote: "billed annually",
    description: "For small teams getting started with structured learning and skill tracking.",
    badge: null,
    featured: false,
    features: [
      "Up to 25 learners",
      "Skill gap assessment",
      "5 learning paths",
      "Basic analytics dashboard",
      "Learner progress tracking",
      "Email support",
    ],
    missing: ["Course builder", "Verified credentials", "API access", "SSO"],
  },
  {
    id: "growth",
    name: "Growth",
    price: "$18",
    period: "/user/mo",
    annualNote: "billed annually",
    description: "For growing organisations investing in L&D at scale.",
    badge: "Most popular",
    featured: true,
    features: [
      "Up to 250 learners",
      "Advanced skill matrix",
      "Unlimited learning paths",
      "No-code course builder",
      "Verified credentials",
      "Full analytics + CSV export",
      "Department-level reporting",
      "Priority email & chat support",
    ],
    missing: ["API access", "SSO / SCORM", "Dedicated CSM"],
  },
  {
    id: "scale",
    name: "Scale",
    price: "$32",
    period: "/user/mo",
    annualNote: "billed annually",
    description: "For large teams needing deep compliance and integration support.",
    badge: null,
    featured: false,
    features: [
      "Up to 1,000 learners",
      "All Growth features",
      "API access",
      "SCORM / xAPI integration",
      "Custom branding",
      "Advanced compliance reports",
      "Dedicated onboarding manager",
    ],
    missing: ["On-premise option", "Dedicated CSM", "SLA guarantee"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    period: "",
    annualNote: "talk to Sales",
    description: "For enterprises with custom compliance, security, and deployment requirements.",
    badge: null,
    featured: false,
    features: [
      "Unlimited learners",
      "All Scale features",
      "SSO (SAML / OIDC)",
      "On-premise / private cloud",
      "Custom integrations",
      "SLA guarantee",
      "Dedicated Customer Success Manager",
      "Security review & DPA",
    ],
    missing: [],
  },
];

const faqs = [
  {
    q: "Can I change plans later?",
    a: "Yes. You can upgrade or downgrade at any time. When upgrading, you're charged the pro-rata difference. When downgrading, the change takes effect at the end of your billing cycle.",
  },
  {
    q: "What counts as a 'learner'?",
    a: "A learner is any user who has logged in and accessed at least one course or learning path in the current billing month. Admins and L&D managers do not count toward the learner limit.",
  },
  {
    q: "Do you offer annual billing discounts?",
    a: "Yes, the prices shown are annual rates. Monthly billing is available at a 20% premium. Enterprise plans are negotiated annually.",
  },
  {
    q: "Is there a free trial?",
    a: "All plans include a 14-day free trial with full feature access. No credit card required to start.",
  },
];

export default function PricingPage() {
  return (
    <SiteShell>
      {/* Hero */}
      <section className="pt-24 pb-14 bg-(--bg-base)">
        <div className="mx-auto max-w-3xl px-4 text-center">
          <Badge variant="emerald" className="mb-4">Pricing</Badge>
          <h1 className="text-4xl font-bold text-(--text-primary) sm:text-5xl">
            Simple, transparent pricing
          </h1>
          <p className="mt-4 text-lg text-(--text-secondary)">
            14-day free trial on every plan. No credit card required.
          </p>
        </div>
      </section>

      {/* Plans */}
      <section className="pb-20 bg-(--bg-base)">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-4 lg:items-start">
            {plans.map((plan) => {
              const card = (
              <div
                key={plan.id}
                className={
                  plan.featured
                    ? "panel-filled p-6 ring-2 ring-(--brand-indigo) relative"
                    : "panel p-6"
                }
              >
                {plan.badge && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-(--brand-accent) text-(--on-accent)">
                    {plan.badge}
                  </Badge>
                )}

                <div className="mb-5">
                  <h2 className="text-base font-bold text-(--text-primary)">{plan.name}</h2>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-(--text-primary)">{plan.price}</span>
                    {plan.period && <span className="text-sm text-(--text-tertiary)">{plan.period}</span>}
                  </div>
                  <p className="text-[11px] text-(--text-tertiary) mt-0.5">{plan.annualNote}</p>
                  <p className="mt-2 text-xs text-(--text-secondary)">{plan.description}</p>
                </div>

                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs">
                      <Check className="h-3.5 w-3.5 mt-0.5 shrink-0 text-(--brand-accent-text)" aria-hidden />
                      <span className="text-(--text-secondary)">{f}</span>
                    </li>
                  ))}
                  {plan.missing.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-xs">
                      <span className="h-3.5 w-3.5 mt-0.5 shrink-0 flex items-center justify-center text-(--text-tertiary)">-</span>
                      <span className="text-(--text-tertiary) line-through">{f}</span>
                    </li>
                  ))}
                </ul>

                <Button
                  asChild
                  variant={plan.featured ? "default" : "secondary"}
                  className="w-full"
                  size="sm"
                >
                  <Link href={plan.id === "enterprise" ? "/register" : "/register"}>
                    {plan.id === "enterprise" ? "Talk to Sales" : "Start free trial"}
                    <ArrowRight className="ml-1.5 h-3 w-3" aria-hidden />
                  </Link>
                </Button>
              </div>
              );
              return plan.featured ? (
                <StarBorder key={plan.id} color="var(--brand-indigo)">{card}</StarBorder>
              ) : (
                card
              );
            })}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 bg-(--bg-elevated)" aria-labelledby="faq-title">
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h2 id="faq-title" className="text-2xl font-bold text-(--text-primary) text-center mb-10">
            Frequently asked questions
          </h2>
          <dl className="space-y-6">
            {faqs.map((faq) => (
              <div key={faq.q} className="panel p-5">
                <dt className="flex items-start gap-2 text-sm font-semibold text-(--text-primary)">
                  <HelpCircle className="h-4 w-4 mt-0.5 shrink-0 text-(--brand-accent-text)" aria-hidden />
                  {faq.q}
                </dt>
                <dd className="mt-2 pl-6 text-sm text-(--text-secondary) leading-relaxed">
                  {faq.a}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>
    </SiteShell>
  );
}
