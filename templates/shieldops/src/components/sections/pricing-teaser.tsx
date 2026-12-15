"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

// ─── Scroll reveal hook ─────────────────────────────────────────────────────
function useScrollReveal(threshold = 0.15) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry?.isIntersecting) {
          queueMicrotask(() => setVisible(true));
          io.disconnect();
        }
      },
      { threshold },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);

  return { ref, visible };
}

const PRICING_PLANS = [
  {
    name: "Starter",
    price: "$599",
    desc: "For growing security teams",
    features: ["Up to 5 analysts", "1B events/month", "50 endpoints", "Email support"],
    cta: "Start Free Trial",
    highlight: false,
  },
  {
    name: "Professional",
    price: "$1,499",
    desc: "For enterprise security ops",
    features: ["Unlimited analysts", "10B events/month", "Unlimited endpoints", "24/7 SOC support", "Compliance automation"],
    cta: "Get Demo",
    highlight: true,
  },
  {
    name: "Enterprise",
    price: "Custom",
    desc: "For critical infrastructure",
    features: ["Dedicated instance", "Custom data retention", "99.9% uptime SLA", "On-prem option", "Custom integrations"],
    cta: "Contact Sales",
    highlight: false,
  },
];

export function PricingTeaserSection() {
  const { ref: headingRef, visible: headingVisible } = useScrollReveal();
  const { ref: cardsRef, visible: cardsVisible } = useScrollReveal();

  return (
    <section className="bg-surface-1" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <div
            ref={headingRef}
            style={{
              opacity: headingVisible ? 1 : 0,
              transform: headingVisible ? "translateY(0)" : "translateY(16px)",
              transition: "opacity 0.5s ease, transform 0.5s ease",
            }}
          >
            <h2 className="text-3xl font-bold tracking-tight md:text-4xl mb-3">
              Security that scales with you
            </h2>
            <p className="text-muted-foreground">Simple, transparent pricing. No hidden fees.</p>
          </div>
        </div>

        <div ref={cardsRef} className="grid gap-4 sm:grid-cols-3 max-w-4xl mx-auto">
          {PRICING_PLANS.map((plan, i) => (
            <div
              key={plan.name}
              style={{
                opacity: cardsVisible ? 1 : 0,
                transform: cardsVisible ? "translateY(0)" : "translateY(20px)",
                transition: `opacity 0.5s ease ${i * 0.08}s, transform 0.5s ease ${i * 0.08}s`,
              }}
              className={`relative rounded-xl p-6 h-full ${
                plan.highlight
                  ? "border border-primary/40 bg-gradient-to-b from-primary/[0.08] to-surface-1"
                  : "border border-border bg-surface-2"
              }`}
            >
              {plan.highlight && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 z-10">
                  <span className="rounded-full bg-[var(--brand-accent)] px-3 py-1 text-xs font-mono font-semibold text-[var(--brand-accent-foreground)]">Most Popular</span>
                </div>
              )}
              <div className="mb-1 text-sm font-semibold text-foreground">{plan.name}</div>
              <div className="text-xs text-muted-foreground mb-4">{plan.desc}</div>
              <div className="mb-5">
                <span className="text-3xl font-bold font-mono text-foreground">{plan.price}</span>
                {plan.price !== "Custom" && <span className="text-xs text-muted-foreground ml-1">/mo</span>}
              </div>
              <ul className="space-y-2 mb-6">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-center gap-2 text-xs text-muted-foreground">
                    <CheckCircle2 className="h-3.5 w-3.5 text-safe shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
              <Link href="/pricing/"
                className={`block rounded-lg px-4 py-2.5 text-center text-sm font-medium transition-all ${
                  plan.highlight
                    ? "bg-[var(--brand-accent)] text-[var(--brand-accent-foreground)] hover:bg-[var(--brand-accent-hover)] hover:shadow-lg hover:shadow-[0_0_24px_var(--brand-glow)]"
                    : "border border-border text-foreground hover:bg-surface-3"
                }`}
              >
                {plan.cta}
              </Link>
            </div>
          ))}
        </div>

        <p className="text-center text-xs text-muted-foreground mt-6">
          All plans include 14-day free trial · No credit card required ·{" "}
          <Link href="/pricing/" className="text-info underline hover:no-underline">View full feature comparison →</Link>
        </p>
      </div>
    </section>
  );
}
