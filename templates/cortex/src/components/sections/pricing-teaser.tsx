import Link from "next/link";
import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const PLANS = [
  {
    name: "Starter",
    price: "Free",
    period: "",
    description: "For solo developers and small experiments.",
    features: [
      "2 active agents",
      "10,000 API calls / mo",
      "7-day trace retention",
      "Community support",
      "Basic analytics",
    ],
    cta: "Start free",
    href: "/register/",
    highlight: false,
  },
  {
    name: "Pro",
    price: "$49",
    period: "/ month",
    description: "For growing teams running agents in production.",
    features: [
      "15 active agents",
      "250,000 API calls / mo",
      "30-day trace retention",
      "Approval queue gates",
      "Priority support",
      "Team workspace",
    ],
    cta: "Start Pro trial",
    href: "/register/",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    period: "",
    description: "For organisations with compliance requirements.",
    features: [
      "Unlimited agents",
      "Unlimited API calls",
      "1-year audit logs",
      "SSO / SAML",
      "Uptime SLA",
      "Audit log exports",
    ],
    cta: "Contact sales",
    href: "/contact/",
    highlight: false,
  },
] as const;

export function PricingTeaser() {
  return (
    <section className="cv-auto py-[clamp(5rem,8vh,7rem)] bg-(--bg-panel)">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="text-center mb-12">
          <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
            Pricing
          </p>
          <h2 className="text-[clamp(1.8rem,3.5vw,2.8rem)] font-bold tracking-tight text-(--text-primary)">
            Start free. Grow when you need to.
          </h2>
          <p className="mt-4 text-lg text-(--text-secondary)">
            Every new account gets 14 days of Pro. No card needed.
          </p>
        </RevealOnScroll>

        <RevealOnScroll variant="fade-up" delayMs={100} className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PLANS.map(({ name, price, period, description, features, cta, href, highlight }) => (
            <div
              key={name}
              className={highlight ? "panel glow-cyan flex flex-col relative" : "panel flex flex-col"}
            >
              {highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-(--brand-violet) text-(--bg-deep) px-3 py-1 rounded-full">
                    Most popular
                  </span>
                </div>
              )}
              <div className="p-6 flex-1">
                <p className="text-sm font-semibold text-(--text-secondary) uppercase tracking-widest">{name}</p>
                <div className="mt-2 flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-(--text-primary)">{price}</span>
                  {period && <span className="text-sm text-(--text-secondary)">{period}</span>}
                </div>
                <p className="mt-2 text-sm text-(--text-secondary)">{description}</p>
                <ul className="mt-6 flex flex-col gap-2.5">
                  {features.map((f) => (
                    <li key={f} className="flex items-start gap-2 text-sm text-(--text-secondary)">
                      <Check className="w-4 h-4 text-(--brand-violet) flex-shrink-0 mt-0.5" aria-hidden="true" />
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="p-6 pt-0">
                <Button asChild
                    variant={highlight ? "default" : "secondary"}
                    size="default"
                    className="w-full">
<Link href={href}>{cta}</Link>
</Button>
              </div>
            </div>
          ))}
        </RevealOnScroll>
      </div>
    </section>
  );
}
