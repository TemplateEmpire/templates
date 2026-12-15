"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import type { FaqItem } from "@/lib/faq";

/*
 * Shared FAQ accordion — Aria (Aria) accordion style, mapped to Ember tokens.
 * Single-open list (one answer at a time, first open by default); each row is a
 * full-width trigger whose Plus icon rotates to an × inside a glowing coral
 * ring when open, with a smooth grid-rows height animation on the panel.
 *
 * The FAQPage JSON-LD is emitted separately from a Server Component (see
 * @/lib/faq buildFaqJsonLd). a11y: each question is an <h3> wrapping its
 * <button> (heading order), aria-expanded + aria-controls wire the panel, the
 * answer stays in the DOM (height-clipped, aria-hidden when closed) so it's
 * crawlable, and the trigger is a full-width ≥44px target (WCAG 2.5.8).
 */

function AccordionRow({
  item,
  index,
  isOpen,
  onToggle,
}: {
  item: FaqItem;
  index: number;
  isOpen: boolean;
  onToggle: () => void;
}) {
  const panelId = `faq-panel-${index}`;
  const buttonId = `faq-button-${index}`;
  return (
    <div className="border-b border-(--border) last:border-0">
      <h3>
        <button
          type="button"
          id={buttonId}
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-4 py-5 text-left text-sm font-medium text-(--fg) transition-colors hover:text-(--primary) sm:text-base"
        >
          {item.q}
          <span
            aria-hidden="true"
            className={`shrink-0 rounded-full border p-1 transition-all duration-200 ${
              isOpen
                ? "rotate-45 border-(--primary)/40 bg-(--primary)/10 shadow-[0_0_12px_var(--glow-strong)]"
                : "border-(--border)"
            }`}
          >
            <Plus className="size-3.5 text-(--muted-fg)" />
          </span>
        </button>
      </h3>

      <div
        id={panelId}
        role="region"
        aria-labelledby={buttonId}
        aria-hidden={!isOpen}
        className="grid transition-[grid-template-rows] duration-300 ease-out"
        style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
      >
        <div className="overflow-hidden">
          <p className="max-w-2xl pb-5 text-sm leading-relaxed text-(--muted-fg)">{item.a}</p>
        </div>
      </div>
    </div>
  );
}

export function FaqAccordion({
  items,
  className,
}: {
  items: ReadonlyArray<FaqItem>;
  className?: string;
}) {
  // Single-open: one answer at a time, first item open by default (Aria pattern).
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  return (
    <div className={className}>
      {items.map((item, i) => (
        <AccordionRow
          key={item.q}
          item={item}
          index={i}
          isOpen={openIndex === i}
          onToggle={() => setOpenIndex(openIndex === i ? null : i)}
        />
      ))}
    </div>
  );
}
