/* DEMO_CONTENT
 * This section contains sample marketing copy for demonstration.
 * Replace all text and claims with your own before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { SITE_CONFIG } from "@/lib/site-config";
import { BRAND } from "@/lib/tokens";

const FAQ_ITEMS = [
  {
    q: `How quickly can I get set up on ${SITE_CONFIG.name}?`,
    a: "You can take a booking as soon as your page is live. Add your services, set your availability, share your booking link. That's it. No technical skills required.",
  },
  {
    q: "Do my clients need to download an app?",
    a: "No. Clients book through a mobile-friendly web page you share with them. No app download, no account creation required on their end. They just pick a time and confirm.",
  },
  {
    q: "How do payments work?",
    a: "Tendholt uses Stripe to process card payments securely. You can charge deposits at booking, collect the full balance on the day, and accept tips. Payouts go directly to your bank account on a rolling basis.",
  },
  {
    q: "Can I manage staff schedules?",
    a: "Yes, the Team plan supports up to 10 staff members, each with their own calendar, services, and availability. Clients can book a specific staff member or let the system assign the next available slot.",
  },
  {
    q: "What happens to my bookings if I cancel?",
    a: "You keep access until the end of your billing period. You can export all your client and booking data at any time from Settings. Your data is yours and we make it easy to take with you.",
  },
  {
    q: `Does ${SITE_CONFIG.name} send appointment reminders?`,
    a: "Yes. Automatic email reminders fire 24 hours before and 1 hour before each appointment. Pro and Team plans also include SMS reminders, which typically cut no-show rates by 35\u201340%.",
  },
  {
    q: "Which review platforms do you aggregate from?",
    a: "Tendholt currently pulls in Google and Facebook reviews. You can respond directly from your Tendholt dashboard without switching tabs, and track your average rating over time.",
  },
  {
    q: "Is there an annual discount?",
    a: "Yes, paying annually saves you 20% compared to monthly billing. You can switch to annual billing at any time from your account settings.",
  },
];

function FaqItem({
  item,
  isOpen,
  onToggle,
}: {
  item: (typeof FAQ_ITEMS)[0];
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <div
      className="border-b border-tint/8 last:border-0"
    >
      <button
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 py-5 text-left"
        aria-expanded={isOpen}
      >
        <span className="font-medium">{item.q}</span>
        <div
            className={`shrink-0 rounded-full border p-1 transition-all duration-200 ${
              isOpen
                ? "border-(--brand-accent)/40 bg-(--brand-accent)/10 shadow-[0_0_12px_var(--brand-glow)] rotate-45"
                : "border-tint/15"
            }`}
          >
            <Plus className="h-3.5 w-3.5 text-muted-foreground" />
          </div>
      </button>

      {/* CSS grid accordion — no JS animation library needed */}
      <div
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
    <section className="page-section relative px-6" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <RevealOnScroll variant="fade-up" className="text-center" style={{ marginBottom: 'clamp(2rem, 4vh, 4rem)' }}>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">
            FAQ
          </p>
          <h2 className="mb-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            Common questions
          </h2>
          <p className="text-muted-foreground text-lg">
            Everything you need to know before you get started.
          </p>
        </RevealOnScroll>

        {/* Accordion */}
        <div className="relative">
          {/* Glow behind accordion */}
          <div className="pointer-events-none absolute -inset-6 -z-10 flex items-center justify-center" aria-hidden="true">
            <div className="hidden dark:block h-full w-full">
              <AmbientGlow color={BRAND.glow.glowColor} bg={BRAND.glow.glowBg} centre={[0.5, 0.5]} radius={[0.6, 0.5]} intensity={0.20} />
            </div>
            <div className="dark:hidden h-[300px] w-[500px] rounded-full bg-(--brand-accent) opacity-[0.05] blur-[100px]" />
          </div>
          <div className="rounded-2xl border border-tint/8 bg-(--bg-surface) px-6 shadow-xl shadow-black/30">
            {FAQ_ITEMS.map((item, i) => (
              <FaqItem
                key={i}
                item={item}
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
