"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Check, ChevronDown } from "lucide-react";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { BorderGlow } from "@/components/ui/border-glow";
import { SplitHeading } from "@/components/ui/split-heading";

const PricingOrb = dynamic(
  () => import("@/components/ui/pricing-orb").then((m) => m.PricingOrb),
  { ssr: false },
);

const PLANS = [
  {
    name: "Starter",
    price: "Free",
    period: "",
    description: "For solo developers and small experiments.",
    features: [
      "2 active agents",
      "10,000 API calls / month",
      "7-day trace retention",
      "Community support",
      "Basic analytics",
      "1 workspace",
    ],
    absent: ["Approval gates", "Team seats", "SSO", "Audit logs"],
    highlight: false,
  },
  {
    name: "Pro",
    price: "$49",
    period: "/ month",
    description: "For growing teams running agents in production.",
    features: [
      "15 active agents",
      "250,000 API calls / month",
      "30-day trace retention",
      "Approval queue gates",
      "Priority support",
      "Team workspace (5 seats)",
      "DAG visualiser",
      "Webhook integrations",
    ],
    absent: ["SSO / SAML", "Uptime SLA"],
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
      "Custom contract",
      "Dedicated support engineer",
    ],
    absent: [],
    highlight: false,
  },
] as const;

const FAQS = [
  {
    q: "Can I change plans at any time?",
    a: "Yes. Upgrades are prorated immediately. Downgrades take effect at the end of your billing cycle.",
  },
  {
    q: "What counts as an API call?",
    a: "Each LLM request made by an agent is one call, regardless of model. Tool calls (web search, file reads) are not counted.",
  },
  {
    q: "Do you offer a free trial of Pro?",
    a: "Yes. All new accounts start with a 14-day Pro trial with no credit card required.",
  },
  {
    q: "Is the Starter plan really free forever?",
    a: "Yes. We plan to keep the Starter tier free as long as the platform exists.",
  },
];

function FaqItem({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  // Marketing route — no MotionConfig parent — gate motion on user preference.
  const prefersReduced = useReducedMotion();

  return (
    <div className="panel overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="w-full flex items-center justify-between gap-3 p-5 text-left hover:bg-(--bg-surface) transition-colors"
        aria-expanded={open}
      >
        <span className="text-sm font-semibold text-(--text-primary)">{q}</span>
        <motion.span
          animate={{ rotate: open ? 180 : 0 }}
          transition={prefersReduced ? { duration: 0 } : { duration: 0.2 }}
          className="shrink-0"
        >
          <ChevronDown className="w-4 h-4 text-(--text-tertiary)" aria-hidden="true" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={prefersReduced ? false : { height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={prefersReduced ? { opacity: 0 } : { height: 0, opacity: 0 }}
            transition={prefersReduced ? { duration: 0 } : { duration: 0.25, ease: [0.25, 1, 0.5, 1] }}
            className="overflow-hidden"
          >
            <div className="px-5 pb-5 text-sm text-(--text-secondary) leading-relaxed">
              {a}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

type BillingPeriod = "monthly" | "annual";

interface DisplayPrice {
  price: string;
  period: string;
}

function getDisplayPrice(name: string, billing: BillingPeriod): DisplayPrice {
  if (name === "Pro") {
    return billing === "annual"
      ? { price: "$489", period: "/ year" }
      : { price: "$49", period: "/ month" };
  }
  const plan = PLANS.find((p) => p.name === name);
  return { price: plan?.price ?? "", period: plan?.period ?? "" };
}

export function PricingContent() {
  const [billing, setBilling] = useState<BillingPeriod>("monthly");
  const prefersReduced = useReducedMotion();

  return (
    <div className="py-20 lg:py-28 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-14 animate-fade-up">
        <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-3">
          Pricing
        </p>
        <SplitHeading
          type="words"
          className="text-[clamp(2rem,4vw,3rem)] font-bold tracking-tight text-(--text-primary)"
        >
          Simple, transparent pricing
        </SplitHeading>
        <p className="mt-4 text-lg text-(--text-secondary) max-w-xl mx-auto">
          Start free. Scale when you&apos;re ready. No surprise charges.
        </p>

        {/* Monthly / annual toggle */}
        <div
          role="group"
          aria-label="Billing period"
          className="mt-8 inline-flex items-center gap-1 rounded-full border border-(--border-default) bg-(--bg-surface) p-1"
        >
          {(["monthly", "annual"] as const).map((opt) => {
            const isActive = billing === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setBilling(opt)}
                aria-pressed={isActive}
                className="relative rounded-full px-4 py-1.5 text-xs font-semibold transition-colors"
              >
                {isActive && (
                  <motion.span
                    layoutId="billing-toggle-pill"
                    className="absolute inset-0 rounded-full bg-(--brand-violet)"
                    transition={prefersReduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <span
                  className={`relative z-10 ${isActive ? "text-(--bg-deep)" : "text-(--text-secondary)"}`}
                >
                  {opt === "monthly" ? "Monthly" : "Annual"}
                  {opt === "annual" && (
                    <span className={`ml-1.5 text-[10px] font-mono ${isActive ? "text-(--bg-deep)" : "text-(--brand-violet)"}`}>
                      −17%
                    </span>
                  )}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="relative mb-20">
        {/* Floating orb behind Pro card */}
        <div
          className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] z-0"
          aria-hidden="true"
        >
          <PricingOrb />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 relative z-10">
        {PLANS.map(({ name, description, features, absent, highlight }, i) => {
          const { price, period } = getDisplayPrice(name, billing);
          const priceKey = `${name}-${billing}`;
          return (
          <div
            key={name}
            className="animate-fade-up transition-transform duration-200 hover:-translate-y-1"
            style={{ animationDelay: `${i * 100}ms` }}
          >
            <BorderGlow
              glowColor={highlight ? "var(--p-accent-600)" : "var(--glow-border)"}
              borderRadius="0.75rem"
            >
              <SpotlightCard
                spotlightColor="var(--glow-soft)"
                className={
                  highlight
                    ? "glow-cyan flex flex-col relative h-full bg-(--bg-deep) md:scale-[1.02]"
                    : "flex flex-col h-full bg-(--bg-deep)"
                }
              >
                {highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                    <span className="text-[10px] font-mono font-bold uppercase tracking-wider bg-(--brand-violet) text-(--bg-deep) px-3 py-1 rounded-full">
                      Most popular
                    </span>
                  </div>
                )}
                <div className="p-6 flex-1">
                  <p className="text-sm font-semibold text-(--text-secondary) uppercase tracking-widest">{name}</p>
                  <div className="mt-2 flex items-baseline gap-1 min-h-[2.75rem]">
                    <AnimatePresence mode="popLayout" initial={false}>
                      <motion.span
                        key={priceKey}
                        initial={prefersReduced ? false : { y: -8, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { y: 8, opacity: 0 }}
                        transition={prefersReduced ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 32 }}
                        className="text-4xl font-bold text-(--text-primary)"
                      >
                        {price}
                      </motion.span>
                    </AnimatePresence>
                    {period && <span className="text-sm text-(--text-secondary)">{period}</span>}
                  </div>
                  <p className="mt-2 text-sm text-(--text-secondary)">{description}</p>
                  <ul className="mt-6 flex flex-col gap-2">
                    {features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-(--text-secondary)">
                        <Check className="w-4 h-4 text-(--brand-violet) shrink-0 mt-0.5" aria-hidden="true" /> {f}
                      </li>
                    ))}
                    {absent.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-sm text-(--text-tertiary) line-through">
                        <span className="w-4 h-4 shrink-0" aria-hidden="true" /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              </SpotlightCard>
            </BorderGlow>
          </div>
          );
        })}
        </div>
      </div>

      {/* FAQ */}
      <div className="max-w-2xl mx-auto animate-fade-up">
        <h2 className="text-xl font-bold text-(--text-primary) mb-6 text-center">
          Frequently asked questions
        </h2>
        <div className="flex flex-col gap-3">
          {FAQS.map(({ q, a }) => (
            <FaqItem key={q} q={q} a={a} />
          ))}
        </div>
      </div>
    </div>
  );
}
