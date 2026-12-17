import Link from "next/link";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

const PLANS = [
  {
    name: "Starter",
    price: "6",
    period: "per employee / mo",
    desc: "Great for small teams getting off spreadsheets.",
    features: [
      "Up to 50 employees",
      "People directory",
      "Leave management",
      "Basic onboarding",
    ],
    cta: "Get started",
    href: "/register/",
    badge: null,
    highlight: false,
  },
  {
    name: "Growth",
    price: "12",
    period: "per employee / mo",
    desc: "For scaling companies that need full HR visibility.",
    features: [
      "Unlimited employees",
      "Performance reviews",
      "Org chart builder",
      "Recruitment kanban",
      "Chat and calendar sync",
    ],
    cta: "Start free trial",
    href: "/register/",
    badge: "Most popular",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "bespoke contract",
    desc: "Dedicated success, SLAs, and custom workflows.",
    features: [
      "Everything in Growth",
      "SSO / SAML",
      "HRIS data migration",
      "Dedicated CSM",
      "Custom integrations",
    ],
    cta: "Talk to sales",
    href: "/contact/",
    badge: null,
    highlight: false,
  },
] as const;

export function PricingTeaser() {
  // Normal-flow section: header + each plan reveal once as they scroll into
  // view via RevealOnScroll (SSR-visible, reduced-motion-safe). Replaces the
  // former pinned + scrubbed GSAP timeline that rendered the cards at opacity:0
  // and left them invisible whenever the ScrollTrigger didn't fire. The outer
  // RevealOnScroll carries the reveal transform so the highlight card's
  // `md:scale-[1.02]` is preserved on the inner panel.
  return (
    <section
      id="pricing"
      style={{
        paddingTop: "clamp(3rem, 6vh, 8rem)",
        paddingBottom: "clamp(3rem, 6vh, 8rem)",
      }}
      aria-labelledby="pricing-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Header */}
        <RevealOnScroll className="text-center mb-14">
          <h2
            id="pricing-heading"
            className="font-bold text-(--text-primary)"
            style={{ fontSize: "var(--step-4)" }}
          >
            Simple, per-employee pricing
          </h2>
          <p
            className="mt-4 text-(--text-secondary) max-w-md mx-auto"
            style={{ fontSize: "var(--step-0)" }}
          >
            No base fees. One price per person, so you always know what next month will cost.
          </p>
        </RevealOnScroll>

        {/* Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {PLANS.map((plan, i) => (
            <RevealOnScroll
              as="div"
              key={plan.name}
              variant="fade-up"
              delayMs={i * 80}
            >
              <div
                className={
                  plan.highlight
                    ? "panel ring-indigo relative h-full shadow-xl shadow-(--brand-rose)/10 md:scale-[1.02]"
                    : "panel h-full"
                }
              >
                {plan.badge && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <Badge variant="rose" className="shadow-sm">
                      {plan.badge}
                    </Badge>
                  </div>
                )}

                <div className="p-6">
                  <h3 className="font-semibold text-(--text-primary) text-base">
                    {plan.name}
                  </h3>
                  <div className="mt-3 flex items-end gap-1">
                    {plan.price === "Custom" ? (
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
                          className="font-bold text-(--text-primary) leading-none"
                          style={{ fontSize: "var(--step-3)" }}
                        >
                          {plan.price}
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-xs text-(--text-tertiary) mt-0.5">
                    {plan.period}
                  </p>
                  <p className="mt-3 text-sm text-(--text-secondary)">
                    {plan.desc}
                  </p>

                  <ul className="mt-5 space-y-2.5">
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

                  <Button
                    variant={plan.highlight ? "default" : "secondary"}
                    className="mt-6 w-full"
                    asChild
                  >
                    <Link href={plan.href}>
                      {plan.cta}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </Button>
                </div>
              </div>
            </RevealOnScroll>
          ))}
        </div>

        <p className="mt-8 text-center text-sm text-(--text-tertiary)">
          <Link
            href="/pricing/"
            className="hover:text-(--brand-rose) underline underline-offset-4"
          >
            Compare all plan features in detail →
          </Link>
        </p>
      </div>
    </section>
  );
}
