/* DEMO_CONTENT */
/*
 * This section contains sample marketing copy for demonstration.
 * Replace all text and claims with your own before publishing.
 * See DEMO_CONTENT.md for the complete replacement checklist.
 */
"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";

const FAQ_ITEMS = [
  { q: `How does ${SITE_CONFIG.name} work?`, a: `${SITE_CONFIG.name} learns your brand voice from existing documents, style guides, and a handful of best examples. Once configured, it suggests on-brand drafts inline as you write - in your editor, your CMS, or via API. Every output is reviewable; nothing is published without a human in the loop.` },
  { q: "Is my data private and secure?", a: "Your content is encrypted in transit (TLS 1.3) and at rest (AES-256). We do not train shared models on your data, and customer documents are never used to improve outputs for other accounts. Compliance summary and full subprocessor list are available at /security." },
  { q: `Which tools does ${SITE_CONFIG.name} integrate with?`, a: `${SITE_CONFIG.name} ships native integrations for the most common docs, knowledge base, chat, and issue-tracker tools, plus a REST API and webhooks for everything else. Single sign-on via SAML 2.0 is included on Enterprise plans.` },
  { q: "What is the difference between Pro and Enterprise?", a: "Pro covers individuals and small teams up to 10 seats with all writing features and standard support. Enterprise adds SSO/SAML, audit logging, custom data retention, dedicated success contact, a 99.9% uptime SLA, and per-seat volume pricing." },
  { q: "Can I cancel my subscription anytime?", a: "Yes. Cancel from Billing at any time and keep access through the end of your current billing period. We don't lock you into annual contracts - though annual billing saves 17% if you prefer it." },
  { q: "Is there a free trial for Pro?", a: "Every new account starts with a 14-day Pro trial. No credit card required. At trial end you can downgrade to Starter (free forever), upgrade to Pro, or cancel - your documents stay accessible either way." },
  { q: "How accurate is the AI output?", a: `${SITE_CONFIG.name} is a drafting assistant - output reflects your inputs, your brand profile, and the source documents it cites. We're transparent about model limitations and recommend human review on every published piece. Voice-match scoring on each draft helps you spot weak suggestions before they ship.` },
  { q: "Do you offer discounts for teams or non-profits?", a: "Yes. Registered non-profits and educational institutions get 50% off Pro plans. Open-source maintainers and student builders should contact sales for tailored pricing." },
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
  const panelId = `faq-panel-${index}`;
  const triggerId = `faq-trigger-${index}`;
  return (
    <div className="border-b border-(--glass-8) last:border-0">
      <button
        id={triggerId}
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
              : "border-(--glass-15)"
          }`}
        >
          <Plus className="h-3.5 w-3.5 text-muted-foreground" />
        </div>
      </button>

      <div
        id={panelId}
        role="region"
        aria-labelledby={triggerId}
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
    <section className="page-section relative px-6" style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}>
      <div className="mx-auto max-w-3xl">
        <div className="text-center animate-enter" style={{ marginBottom: "clamp(2rem, 4vh, 4rem)" }}>
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
            FAQ
          </p>
          <h2 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Common questions
          </h2>
          <p className="text-muted-foreground text-lg">
            Straight answers for teams evaluating {SITE_CONFIG.name}.
          </p>
        </div>

        <div className="relative">
          <div className="pointer-events-none absolute -inset-6 -z-10 flex items-center justify-center" aria-hidden="true">
            <div className="hidden dark:block h-full w-full">
              <AmbientGlow centre={[0.5, 0.5]} radius={[0.5, 0.4]} intensity={0.12} />
            </div>
            <div className="dark:hidden h-[300px] w-[500px] rounded-full bg-(--brand-accent) opacity-[0.05] blur-[100px]" />
          </div>
          <div className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) px-6 shadow-xl shadow-black/30">
            {FAQ_ITEMS.map((item, i) => (
              <FaqItem
                key={item.q}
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
