/* DEMO_CONTENT — the FAQ answers below assert SOC 2 Type II, GDPR
 * compliance, HIPAA-readiness, and similar regulatory commitments.
 * These are PLACEHOLDER answers; the kit does not ship the underlying
 * controls or audits. Replace every declarative compliance answer with
 * [CUSTOMISE:] copy reflecting your own verified posture before
 * publishing. */

import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";
import { ScrollReveal } from "@/components/ui/scroll-reveal";
import { PageEntrance } from "@/components/ui/page-entrance";

export const metadata: Metadata = {
  title: "FAQ",
  description: "Frequently asked questions about Crewholt.",
};

const FAQS = [
  {
    q: "How long does it take to set up Crewholt?",
    a: "Most teams are up and running in under 10 minutes. Import employees from a CSV, connect your calendar and team chat, and you're ready to go.",
  },
  {
    q: "Do I need a credit card to start?",
    a: "No. The 14-day free trial requires no credit card. You only enter payment details when you're ready to subscribe.",
  },
  {
    q: "What happens to my data if I cancel?",
    a: "You can export all data (employees, leave, reviews) as CSV or JSON for 30 days after cancellation. After that, data is permanently deleted per our Privacy Policy.",
  },
  {
    q: "How does Crewholt handle data protection?",
    a: "Crewholt includes a data processing agreement, consent records, deletion requests and data exports. You choose the region where your data is stored.",
  },
  {
    q: "Can I use Crewholt for international teams?",
    a: "Absolutely. Crewholt supports multiple timezones, currency formats, and country-specific leave policies. Payroll runs can be exported for your local provider.",
  },
  {
    q: "How does per-employee pricing work?",
    a: "You pay for the number of active employees at the end of each billing cycle. Deactivated employees don't count. No base fees.",
  },
  {
    q: "Do you offer discounts for annual billing?",
    a: "Yes. Annual billing saves 17% compared to monthly. Contact sales for volume discounts on 200+ employees.",
  },
  {
    q: "Can I move from another HR system?",
    a: "Yes. Import people, leave and reviews from a CSV export. On Enterprise plans our support team does the move for you.",
  },
];

export default function FaqPage() {
  return (
    <SiteShell>
      <div
        style={{
          paddingTop: "clamp(7rem, 10vh, 9rem)",
          paddingBottom: "clamp(3rem, 6vh, 8rem)",
        }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <PageEntrance className="text-center mb-14">
            <h1
              className="font-bold text-(--text-primary)"
              style={{ fontSize: "var(--step-4)" }}
            >
              Frequently Asked Questions
            </h1>
            <p className="mt-3 text-(--text-secondary)" style={{ fontSize: "var(--step-0)" }}>
              Quick answers to common questions about Crewholt.
            </p>
          </PageEntrance>

          <ScrollReveal staggerClass="sr-faq" className="space-y-4">
            {FAQS.map((faq) => (
              <details
                key={faq.q}
                className="sr-faq panel group"
                style={{ opacity: 0 }}
              >
                <summary className="flex items-center justify-between p-5 cursor-pointer text-sm font-semibold text-(--text-primary) hover:text-(--brand-rose) transition-colors list-none [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <span className="text-(--text-tertiary) group-open:rotate-45 transition-transform text-lg ml-4 shrink-0">
                    +
                  </span>
                </summary>
                <div className="px-5 pb-5 text-sm text-(--text-secondary) leading-relaxed -mt-1">
                  {faq.a}
                </div>
              </details>
            ))}
          </ScrollReveal>

          <p className="mt-10 text-center text-sm text-(--text-secondary)">
            Still have questions?{" "}
            <Link href="/contact/" className="text-(--brand-rose) underline underline-offset-4">
              Contact us
            </Link>
          </p>
        </div>
      </div>
    </SiteShell>
  );
}
