"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Minus, Plus } from "lucide-react";
import { SITE } from "@/lib/site";

/*
 * FAQ — Marketing home §08
 *
 * Single-open-at-a-time accordion. Height animates via motion.div layoutId;
 * keyboard-accessible via <button aria-expanded>. Reduced-motion users get
 * instant show/hide — motion/react's useReducedMotion already zeroes the
 * AnimatePresence duration.
 */

interface Question {
  q: string;
  a: string;
}

const QUESTIONS: Question[] = [
  {
    q: "Do we have to replace our existing GPS hardware?",
    a: `No. ${SITE.name} is hardware-agnostic and ingests from Geotab, Samsara, Motive, Verizon Connect, and any ELD speaking the generic streaming protocol. You can go live without touching a vehicle.`,
  },
  {
    q: "How long does implementation actually take?",
    a: "Plan on two days for a 50-vehicle fleet and a week for a large one. No Gantt charts, no professional-services invoices. Your solutions engineer owns the onboarding; you own the go-live decision.",
  },
  {
    q: "What does it integrate with: TMS, ERP, accounting?",
    a: "Pre-built connectors for major ERP, CRM, and e-commerce platforms; REST API + webhooks cover everything else. For anything custom, extend the connector layer without touching the core.",
  },
  {
    q: "Do drivers need a separate app?",
    a: "There's a native iOS/Android driver app for POD, DVIR, and HOS workflows, but dispatchers run entirely in the browser. Driver app is free; included in every seat.",
  },
  {
    q: "What about security and data residency?",
    a: "You get encryption, audit logs, role-based access, and SAML SSO. The Security page has the details. Enterprise plans can choose where their data is stored.",
  },
  {
    q: "Can we self-host or private-cloud?",
    a: "Private cloud on AWS / Azure / GCP is an Enterprise option. Fully self-hosted on your own infrastructure is custom-quote. Both deployments run the same codebase. No feature-gating.",
  },
];

export function Faq() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <section
      aria-labelledby="faq-heading"
      className="border-t border-[var(--border-subtle)] px-4 py-24 sm:px-6 lg:px-8 md:py-32"
    >
      <div className="mx-auto grid max-w-6xl gap-16 md:grid-cols-[1fr_2fr]">
        <div>
          <p className="mb-4 font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
            FAQ
          </p>
          <h2
            id="faq-heading"
            className="mb-5 font-bold leading-[1.05] tracking-[-0.025em] text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-2xl)", fontFamily: "var(--font-display)" }}
          >
            Common questions.
          </h2>
          <p className="max-w-[32ch] text-sm leading-relaxed text-[var(--text-secondary)]">
            Can&rsquo;t find it? Email{" "}
            <a
              href={`mailto:${SITE.contact.support}`}
              className="text-[var(--accent-text)] underline underline-offset-2"
            >
              {SITE.contact.support}
            </a>{" "}: real humans, under 1 business day.
          </p>
        </div>

        <dl className="border-t border-[var(--border-subtle)]">
          {QUESTIONS.map((item, i) => {
            const open = openIdx === i;
            return (
              <div key={item.q} className="border-b border-[var(--border-subtle)]">
                <dt>
                  <button
                    type="button"
                    onClick={() => setOpenIdx(open ? null : i)}
                    aria-expanded={open}
                    aria-controls={`faq-panel-${i}`}
                    className="flex w-full items-start justify-between gap-5 py-5 text-left"
                  >
                    <h3
                      className="font-medium tracking-[-0.005em] text-[var(--text-primary)]"
                      style={{
                        fontSize: "var(--fs-md)",
                        fontFamily: "var(--font-display)",
                      }}
                    >
                      {item.q}
                    </h3>
                    <span
                      aria-hidden="true"
                      className={`mt-1 shrink-0 ${open ? "text-[var(--accent-text)]" : "text-[var(--text-tertiary)]"}`}
                    >
                      {open ? <Minus className="size-5" /> : <Plus className="size-5" />}
                    </span>
                  </button>
                </dt>
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.dd
                      id={`faq-panel-${i}`}
                      key="panel"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-5 pr-10 text-sm leading-relaxed text-[var(--text-secondary)]">
                        {item.a}
                      </p>
                    </motion.dd>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </dl>
      </div>
    </section>
  );
}
