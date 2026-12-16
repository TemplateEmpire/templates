"use client";

import React, { useEffect, useState } from "react";
import { useMotionSafe } from "@/lib/motion";
import { SITE_CONFIG } from "@/config/site";
import { avatarGradient } from "@/lib/avatar-gradient-data";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

const TESTIMONIALS = [
  { quote: `We used to spend four days on month-end close. With ${SITE_CONFIG.name}, we're done in under two hours.`, name: "Sarah Chen", role: "CFO", company: "Westmoor Holdings", initials: "SC" },
  { quote: "Virtual card controls mean I can give every team their own budget with hard limits. No more chasing receipts.", name: "Marcus Williams", role: "Finance Lead", company: "Nova Systems", initials: "MW" },
  { quote: "Multi-currency support is first-class. We operate in 12 countries and FX reconciliation is automatic.", name: "Priya Kapoor", role: "VP Finance", company: "Axis Partners", initials: "PK" },
  { quote: "The approval workflow saved us from a $40k duplicate payment. Paid for itself in week one.", name: "Tom Bradshaw", role: "Controller", company: "Bolt Commerce", initials: "TB" },
  { quote: "Our auditors love the audit trail. Every transaction, every approval, every change, timestamped.", name: "Aisha Johnson", role: "Head of Compliance", company: "TrustBridge", initials: "AJ" },
  { quote: `We replaced three separate tools with ${SITE_CONFIG.name}. Cards, expenses, invoices: one platform.`, name: "Lucas Kim", role: "CTO", company: "Streamline AI", initials: "LK" },
  { quote: "The real-time spend dashboard means I know exactly where we are before every board meeting.", name: "Elena Voronova", role: "Finance Director", company: "CloudForge", initials: "EV" },
  { quote: "Receipt matching is magical. 95% of transactions auto-categorise. My team focuses on strategy now.", name: "James Okonkwo", role: "Ops Lead", company: "Greenline Labs", initials: "JO" },
  { quote: "Expense reports used to take my team a full day. Now they're submitted in under a minute.", name: "Claire Dupont", role: "People Ops", company: "Résonance", initials: "CD" },
  { quote: "The budget vs actual view is exactly what I've been asking finance tools for years to build.", name: "Daniel Park", role: "VP Engineering", company: "DataStack", initials: "DP" },
  { quote: `${SITE_CONFIG.name}'s API is excellent. We integrated it with our ERP in a day. Documentation is superb.`, name: "Hana Yoshida", role: "Lead Engineer", company: "Kōdō Systems", initials: "HY" },
  { quote: "We cut our monthly close from 5 days to half a day. The ROI was obvious within the first month.", name: "Nicole Torres", role: "CFO", company: "Windcrest Capital", initials: "NT" },
];

const COLUMNS = [
  TESTIMONIALS.slice(0, 4),
  TESTIMONIALS.slice(4, 8),
  TESTIMONIALS.slice(8, 12),
];

function TestimonialCard({ quote, name, role, company, initials }: (typeof TESTIMONIALS)[0]) {
  return (
    <div className="mb-4">
      <div className="rounded-2xl border border-border bg-card/80 p-6 transition-shadow duration-300 hover:shadow-lg hover:shadow-primary/5">
        <p className="mb-4 text-sm leading-relaxed text-muted-foreground">
          &ldquo;{quote}&rdquo;
        </p>
        <div className="flex items-center gap-3">
          <div
            className="flex h-10 w-10 items-center justify-center rounded-full text-xs font-bold text-white"
            style={{ backgroundImage: avatarGradient(initials) }}
          >
            {initials}
          </div>
          <div>
            <div className="text-sm font-semibold text-foreground">{name}</div>
            <div className="text-xs text-muted-foreground">{role} · {company}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

function MarqueeColumn({
  items,
  durationS = 40,
  disabled = false,
}: {
  items: typeof TESTIMONIALS;
  durationS?: number;
  disabled?: boolean;
}) {
  const doubled = [...items, ...items];

  return (
    <div className="relative h-[600px] overflow-hidden">
      <div
        className={disabled ? "" : "animate-[marquee-up_var(--dur)_linear_infinite]"}
        style={{ "--dur": `${durationS}s` } as React.CSSProperties}
      >
        {doubled.map((t, i) => (
          <TestimonialCard key={i} {...t} />
        ))}
      </div>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-24"
        style={{ backgroundImage: "linear-gradient(to bottom, var(--background), transparent)" }}
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-24"
        style={{ backgroundImage: "linear-gradient(to top, var(--background), transparent)" }}
      />
    </div>
  );
}

export function TestimonialsSection() {
  const motionSafe = useMotionSafe();
  // Defer motion-driven className changes (via `disabled` prop) until after
  // mount so SSR and the first client render agree on the className string
  // (React #418 guard).
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe hydration gate
  useEffect(() => setMounted(true), []);
  const prefersReduced = !mounted || !motionSafe;

  return (
    <section className="relative overflow-hidden" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll
          variant="fade-up"
          className="mx-auto max-w-2xl text-center"
          style={{ marginBottom: 'clamp(2rem, 4vh, 4rem)' }}
        >
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-primary">
            Wall of love
          </p>
          <h2 className="text-3xl font-bold tracking-tight lg:text-4xl">
            What finance leaders say
          </h2>
          <p className="mt-4 text-muted-foreground">
            See why CFOs and finance teams choose {SITE_CONFIG.name} to manage company spend.
          </p>
          <p className="mt-4 text-sm text-muted-foreground">Sample testimonials. These people and companies are invented.</p>
        </RevealOnScroll>

        {/* Mobile — single column */}
        <div className="sm:hidden">
          <MarqueeColumn items={TESTIMONIALS} durationS={40} disabled={prefersReduced} />
        </div>

        {/* Desktop — three columns at different speeds */}
        <div className="hidden gap-4 sm:grid sm:grid-cols-2 lg:grid-cols-3">
          <MarqueeColumn items={COLUMNS[0]!} durationS={38} disabled={prefersReduced} />
          <MarqueeColumn items={COLUMNS[1]!} durationS={30} disabled={prefersReduced} />
          <div className="hidden lg:block">
            <MarqueeColumn items={COLUMNS[2]!} durationS={45} disabled={prefersReduced} />
          </div>
        </div>
      </div>
    </section>
  );
}
