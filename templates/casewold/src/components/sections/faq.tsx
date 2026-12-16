/* DEMO_CONTENT
 * This section contains sample marketing copy for demonstration.
 * Replace all text and claims with your own before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

const FAQ_ITEMS = [
  {
    q: `How does ${SITE_CONFIG.name} handle conflict checking?`,
    a: `On matter intake, ${SITE_CONFIG.name} automatically cross-references the new client and opposing parties against your entire client history. Any potential conflict is flagged with a risk level before you open the matter.`,
  },
  {
    q: "Is my client data secure?",
    a: "Yes. All data is encrypted at rest (AES-256) and in transit (TLS 1.3). No client data is ever shared with third parties or used to train AI models.", // [CUSTOMISE: verify against your actual DPA and data-processing policies before publishing]
  },
  {
    q: `What billing formats does ${SITE_CONFIG.name} export?`,
    a: `${SITE_CONFIG.name} exports LEDES 1998B, LEDES 2000, and standard PDF invoices. Custom invoice templates are available on Firm and Enterprise plans.`,
  },
  {
    q: "Can I migrate from my existing practice management software?",
    a: "Yes, the import wizard supports CSV export from most major practice management platforms. Our onboarding team can assist for Enterprise migrations.",
  },
  {
    q: "How many users can I add on each plan?",
    a: "Solo: 1 user. Firm: unlimited users (fair-use policy applies). Enterprise: unlimited with per-seat pricing and SSO/SAML provisioning.",
  },
  {
    q: "Is there a free trial?",
    a: "Yes, every new account starts with a 14-day full-featured Firm trial, no credit card required. Downgrade, upgrade, or cancel any time during the trial.", // [CUSTOMISE: update trial length, plan, and credit-card policy to match your actual offer]
  },
  {
    q: "What happens to my data if I cancel?",
    a: "You can export all your matters, documents, time entries, and contacts at any time from Settings. After cancellation, your data is retained for 90 days before deletion.", // [CUSTOMISE: replace 90 days with your actual data-retention policy]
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
  const btnId = `faq-btn-${index}`;
  const panelId = `faq-panel-${index}`;
  return (
    <div
      className={`relative border-b border-tint/8 last:border-0 transition-colors duration-200 ${
        isOpen ? "bg-(--brand-accent)/[0.03]" : ""
      }`}
    >
      {/* Left accent bar — visible when open */}
      <div
        className="absolute left-0 top-0 bottom-0 w-0.5 transition-opacity duration-200"
        style={{
          background: "var(--brand-accent)",
          opacity: isOpen ? 1 : 0,
        }}
        aria-hidden="true"
      />

      <button
        id={btnId}
        onClick={onToggle}
        className="flex w-full items-center justify-between gap-4 py-5 pl-4 pr-2 text-left"
        aria-expanded={isOpen}
        aria-controls={panelId}
      >
        <span
          className="font-medium text-sm transition-colors duration-200"
          style={{ color: isOpen ? "var(--text-primary)" : undefined }}
        >
          {item.q}
        </span>
        <div
          aria-hidden="true"
          className={`shrink-0 rounded-full border p-1 transition-all duration-200 ${
            isOpen
              ? "border-(--brand-accent)/40 bg-(--brand-accent)/10 shadow-[0_0_12px_var(--brand-glow)] rotate-45"
              : "border-tint/15"
          }`}
        >
          <Plus className="h-3.5 w-3.5 text-muted-foreground" aria-hidden="true" />
        </div>
      </button>

      {/* CSS grid accordion */}
      <div
        id={panelId}
        aria-labelledby={btnId}
        aria-hidden={!isOpen}
        className="grid transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <p className="pb-5 pl-4 pr-2 text-muted-foreground text-sm leading-relaxed max-w-2xl">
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
    <section
      className="relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
      aria-labelledby="faq-heading"
    >
      <div className="mx-auto max-w-3xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            FAQ
          </p>
          <h2
            id="faq-heading"
            className="mb-4 font-display font-normal tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(1.8rem, 3vw + 0.5rem, 3rem)" }}
          >
            Common{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              questions
            </span>
          </h2>
          <p className="text-(--text-secondary)" style={{ fontSize: "clamp(0.95rem, 1vw + 0.5rem, 1.125rem)" }}>
            Everything your firm needs to know before getting started.
          </p>
        </div>

        {/* Accordion — sits directly on the page, no card wrapper */}
        <div className="divide-y divide-tint/8">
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
    </section>
  );
}
