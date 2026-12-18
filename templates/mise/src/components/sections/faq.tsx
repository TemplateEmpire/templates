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
    q: `Does ${SITE_CONFIG.name} integrate with my POS?`,
    a: `${SITE_CONFIG.name} integrates with major POS systems via their published APIs. Tickets sync from POS to the kitchen display in real time; menu changes flow back to the POS. See /features for the current integration list.`, // [CUSTOMISE: replace with the specific POS vendors you actually integrate before publishing]
  },
  {
    q: "How does the floor plan handle walk-ins vs reservations?",
    a: "Tables show four states: Available, Reserved, Seated, and Dirty. The hostess can drag a walk-in onto any Available table, or release a Reserved table back to the pool if the party is a no-show. Turn-time predictions surface as a hint badge per table.", // [CUSTOMISE: confirm against your actual booking workflow]
  },
  {
    q: "Can I tag allergens and dietary preferences?",
    a: "Every menu item carries allergen badges (gluten, dairy, nuts, shellfish, soy, eggs, sesame, sulphites) and dietary tags (vegan, vegetarian, halal, kosher, low-carb). Front-of-house sees these on the order ticket; the kitchen display flags them on the pass.",
  },
  {
    q: "What does the kitchen display show?",
    a: "A four-column board, New / In Progress / Ready / Served, with countdown timers per ticket. Cards include table number, items ordered, station routing badges (Grill / Larder / Pastry), and time-elapsed colour shift (green → amber → red).",
  },
  {
    q: "How does inventory + waste tracking work?",
    a: "Stock items live in a list with current quantity, par level, and supplier. Low-stock alerts surface as badges. The waste log captures date, item, quantity, and reason, useful for COGS analysis and supplier conversations.", // [CUSTOMISE: confirm against your actual waste-tracking workflow]
  },
  {
    q: "Is my guest data secure?",
    a: "Yes. All data is encrypted at rest (AES-256) and in transit (TLS 1.3). Guest contact details, dietary preferences, and stay history are never shared with third parties or used to train AI models.", // [CUSTOMISE: verify against your actual DPA and data-processing policies before publishing]
  },
  {
    q: "Can I run multiple venues from one account?",
    a: "Yes, Multi-site plans let you manage every venue from one workspace with central menu sync, group-level reporting, and role-based access. Pricing is per-venue; each new location activates with a setup wizard. Contact sales for groups over 10 venues.",
  },
  {
    q: "Is there a free trial?",
    a: "Yes, every new account starts with a 14-day full-featured Growth trial, no credit card required. Downgrade, upgrade, or cancel any time during the trial.", // [CUSTOMISE: update trial length, plan, and credit-card policy to match your actual offer]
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
      className={`relative border-b border-white/8 last:border-0 transition-colors duration-200 ${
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
              : "border-white/15"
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
            Everything you need to know before getting service running.
          </p>
        </div>

        {/* Accordion — sits directly on the page, no card wrapper */}
        <div className="divide-y divide-white/8">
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
