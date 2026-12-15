/* DEMO_CONTENT
 * This section contains sample marketing copy for demonstration.
 * Replace all text and claims with your own before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";

const FAQ_ITEMS = [
  {
    q: `How does ${SITE_CONFIG.name} work?`,
    a: `${SITE_CONFIG.name} sits between your channels (Airbnb, Booking.com, VRBO, Expedia, your direct site) and your day-to-day workflow. Bookings flow into a unified reservation timeline; guest messages land in one inbox; rates and availability sync two-way every minute. You manage one place: we keep every channel in step.`,
  },
  {
    q: "Which channels do you sync with?",
    a: "Airbnb, Booking.com, VRBO, and Expedia natively, plus your direct booking site via the included booking widget or API. Two-way calendar sync runs every minute; rate parity warnings surface within five. Adding a new channel doesn't require re-entering your listing; propagation is automatic.",
  },
  {
    q: "How does channel sync handle conflicts?",
    a: "Three-direction reconciliation: outbound (centre to channel), inbound (channel to centre), and conflict resolution when two channels write at the same time. Edge cases are flagged on the Channels dashboard with a one-click force-resync. Most cheaper tools skip the conflict-resolution step. That's where double bookings hide.",
  },
  {
    q: "Is my guest data private and secure?",
    a: "Yes. Guest PII is encrypted at rest (AES-256) and in transit (TLS 1.3), and is never used to train shared models. Enterprise plans include data-residency options. Our architecture is built around continuous control monitoring and audit-ready evidence collection. The kit ships GDPR + CCPA/CPRA wiring (consent banner, /privacy, /do-not-sell, /accessibility); developers complete the policy text and confirm wording with their own legal counsel.",
  },
  {
    q: "What's the difference between Host, Manager, and Enterprise?",
    a: "Host fits sole hosts up to 5 properties, all channel integrations, the unified inbox, and the housekeeping board. Manager adds team seats, rate-parity warnings, lead-time pricing curves, and full RevPAR/ADR/occupancy analytics for portfolios up to 25. Enterprise removes the property cap and adds SSO, custom fields, dedicated onboarding, and SLAs.",
  },
  {
    q: "Can I cancel my subscription anytime?",
    a: "Yes. Cancel from your dashboard with one click. You keep access through the end of your current billing period. No surprise charges. Your reservation data, guest messages, and channel connections export to CSV so you walk away with what you put in.",
  },
  {
    q: "Is there a free trial?",
    a: `Every new account starts with a 14-day full-featured trial, no credit card required. You can connect channels, import existing reservations, and run live bookings during the trial. Downgrade or cancel at any point.`,
  },
  {
    q: "Do you offer onboarding for multi-property portfolios?",
    a: "Yes. Manager plans include guided imports. We'll help migrate your existing properties from another PMS, reconcile historic bookings, and validate channel connections before go-live. Enterprise plans add a dedicated onboarding manager and a launch playbook tailored to your portfolio size.",
  },
];

function FaqItem({
  item,
  index,
  isOpen,
  onToggle,
}: {
  item: (typeof FAQ_ITEMS)[0];
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const buttonId = `faq-button-${index}`;
  const panelId = `faq-panel-${index}`;
  return (
    <div
      className="border-b border-white/8 last:border-0"
    >
      <button
        id={buttonId}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
        aria-expanded={isOpen}
        aria-controls={panelId}
      >
        <span className="font-medium">{item.q}</span>
        <div
            className={`shrink-0 rounded-full border p-1 transition-all duration-200 ${
              isOpen
                ? "border-(--brand-accent)/40 bg-(--brand-accent)/10 shadow-[0_0_12px_var(--brand-glow)] rotate-45"
                : "border-white/15"
            }`}
          >
            <Plus className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
      </button>

      {/* CSS grid accordion — no JS animation library needed.
          aria-hidden + role=region + aria-labelledby give the panel an
          accessible name from the question and remove its content from
          the AT tree when collapsed (visual collapse alone wouldn't do
          that — SC 4.1.2). */}
      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        aria-hidden={!isOpen}
        className="grid transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <p className="pb-5 text-muted-foreground text-sm leading-relaxed max-w-2xl">
            {item.a}
          </p>
        </div>
      </div>
    </div>
  );
}

export function Faq() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="section-offscreen relative px-6" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="text-center animate-enter" style={{ marginBottom: 'clamp(2rem, 4vh, 4rem)' }}>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">
            FAQ
          </p>
          <h2 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Common questions
          </h2>
          <p className="text-muted-foreground text-lg">
            Everything hosts and operators ask before they switch.
          </p>
        </div>

        {/* Accordion */}
        <div className="relative">
          {/* Glow behind accordion */}
          <div className="pointer-events-none absolute -inset-6 -z-10 flex items-center justify-center" aria-hidden="true">
            <div className="hidden dark:block h-full w-full">
              <AmbientGlow centre={[0.5, 0.5]} radius={[0.5, 0.4]} intensity={0.12} />
            </div>
            <div className="dark:hidden h-[300px] w-[500px] rounded-full bg-(--brand-accent) opacity-[0.05] blur-[100px]" />
          </div>
          <div className="rounded-2xl border border-white/8 bg-(--bg-surface) px-6 shadow-xl shadow-black/30">
            {FAQ_ITEMS.map((item, i) => (
              <FaqItem
                key={i}
                item={item}
                index={i}
                isOpen={openIndex === i}
                onToggle={() => setOpenIndex(openIndex === i ? null : i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
