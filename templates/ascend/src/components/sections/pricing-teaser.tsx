/* Server Component — renders <RevealOnScroll> and <StarBorder> as
   Client Component boundaries. Static plan data, copy, and section
   wrapper markup stay on the server. */
import Link from "next/link";
import { Check, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarBorder } from "@/components/ui/star-border";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const plans = [
  {
    id: "starter",
    name: "Starter",
    price: "$8",
    period: "/user/mo",
    description: "For small teams getting started with structured learning.",
    badge: null,
    features: [
      "Up to 25 learners",
      "Skill gap assessment",
      "5 learning paths",
      "Basic analytics",
      "Email support",
    ],
    variant: "secondary" as const,
    href: "/register/",
  },
  {
    id: "growth",
    name: "Growth",
    price: "$18",
    period: "/user/mo",
    description: "For growing organisations investing in L&D at scale.",
    badge: "Most popular",
    features: [
      "Up to 250 learners",
      "Advanced skill matrix",
      "Unlimited learning paths",
      "Course builder",
      "Verified credentials",
      "Full analytics + export",
      "Priority support",
    ],
    variant: "default" as const,
    href: "/register/",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For large enterprises with deep integration requirements.",
    badge: null,
    features: [
      "Unlimited learners",
      "SSO & SCORM/xAPI",
      "Custom branding",
      "API access",
      "Dedicated CSM",
      "SLA guarantee",
      "On-premise option",
    ],
    variant: "secondary" as const,
    href: "/pricing/",
  },
];

export function PricingTeaser() {
  return (
    <section
      className="py-24 bg-(--bg-base)"
      aria-labelledby="pricing-teaser-title"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="text-center max-w-2xl mx-auto mb-14">
          <h2
            id="pricing-teaser-title"
            className="text-3xl font-bold text-(--text-primary) sm:text-4xl"
          >
            Simple, transparent pricing
          </h2>
          <p className="mt-4 text-lg text-(--text-secondary)">
            Start free for 14 days. No credit card required.
          </p>
        </RevealOnScroll>

        {/* Pricing cards intentionally share a single RevealOnScroll wrapper
            (no per-card stagger). A staggered animationDelay on `.animate-fade-up`
            (which uses `animation-fill-mode: backwards` — see globals.css) — or a
            Motion whileInView with delay on each card — would briefly produce
            focusable-but-invisible "Get started" links/buttons before the delay
            elapses — a keyboard a11y hazard. The global reduced-motion safety
            net in globals.css zeros animation-delay for reduced-motion users;
            the lack of stagger here covers the full-motion path on both desktop
            (Motion) and mobile (CSS) branches. */}
        <RevealOnScroll variant="fade-up" delayMs={100} className="grid gap-6 lg:grid-cols-3 lg:items-start">
          {plans.map((plan) => {
            const cardContent = (
              <div
                key={plan.id}
                className={
                  plan.badge
                    ? "panel-filled p-7 ring-2 ring-(--brand-indigo) relative"
                    : "panel p-7"
                }
              >
                {plan.badge && (
                  <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-(--brand-accent) text-(--on-accent)">
                    {plan.badge}
                  </Badge>
                )}

                <div className="mb-5">
                  <h3 className="text-base font-bold text-(--text-primary)">
                    {plan.name}
                  </h3>
                  <div className="mt-2 flex items-baseline gap-1">
                    <span className="text-3xl font-extrabold text-(--text-primary)">
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span className="text-sm text-(--text-tertiary)">
                        {plan.period}
                      </span>
                    )}
                  </div>
                  <p className="mt-2 text-sm text-(--text-secondary)">
                    {plan.description}
                  </p>
                </div>

                <ul className="space-y-2.5 mb-7">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm">
                      <Check
                        className="h-4 w-4 mt-0.5 shrink-0 text-(--brand-accent-text)"
                        aria-hidden
                      />
                      <span className="text-(--text-secondary)">{f}</span>
                    </li>
                  ))}
                </ul>

                <Button asChild variant={plan.variant} className="w-full">
                  <Link href={plan.href}>
                    Get started
                    <ArrowRight className="ml-2 h-3.5 w-3.5" aria-hidden />
                  </Link>
                </Button>
              </div>
            );
            return plan.badge ? (
              <StarBorder key={plan.id} color="var(--brand-indigo)">{cardContent}</StarBorder>
            ) : (
              cardContent
            );
          })}
        </RevealOnScroll>

        <p className="mt-8 text-center text-sm text-(--text-tertiary)">
          Need a custom quote?{" "}
          <Link
            href="/pricing/"
            className="text-(--brand-accent-text) underline underline-offset-2"
          >
            See full pricing →
          </Link>
        </p>
      </div>
    </section>
  );
}
