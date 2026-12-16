/* DEMO_CONTENT
 * Motif — Terms of Service.
 *
 * The copy below is illustrative and does NOT constitute legal advice.
 * Before publishing, have this page reviewed by a qualified solicitor.
 *
 * Entity and jurisdiction references are ILLUSTRATIVE (the fictional
 * `${SITE_CONFIG.name} Studio Ltd` entity in `LEGAL_ENTITY`). Replace `LEGAL_ENTITY` and
 * `SITE` in `src/lib/site.ts` with your real details before publishing.
 */

import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE, LEGAL_ENTITY } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms of Service for ${SITE.name} Studio: please read before engaging our services.`,
};

const SECTIONS = [
  {
    heading: "1. Acceptance of terms",
    body: `By engaging ${LEGAL_ENTITY.companyName} ('${SITE.name}', 'we', 'us') for creative or technical services, you agree to the terms outlined in this document. These terms apply to all client engagements, proposals, and project agreements. If you do not agree, do not engage our services.`,
  },
  {
    heading: "2. Scope of services",
    body: "The scope of services for each project is defined in the relevant proposal or statement of work (SOW). Work outside the agreed scope may be subject to additional fees. We will notify you before proceeding with out-of-scope work where practicable.",
  },
  {
    heading: "3. Payment terms",
    body: "Projects are invoiced according to the payment schedule in your SOW. Standard terms are 50% on project commencement and 50% on final delivery. Invoices are due within 14 days of issue. Late payments may incur interest at 8% per annum above the Bank of England base rate.",
  },
  {
    heading: "4. Intellectual property",
    body: `Upon full payment of all invoices, ${SITE.name} assigns all intellectual property rights in the final delivered work to the client. Preliminary work, rejected concepts, and internal tools remain the property of ${SITE.name} unless explicitly otherwise agreed in writing. We reserve the right to display the finished work in our portfolio unless the client requests otherwise in writing.`,
  },
  {
    heading: "5. Confidentiality",
    body: "Both parties agree to keep confidential information received from the other party. We will not disclose your business information to third parties without consent, except where required by law. You agree not to disclose our internal processes, pricing, or methodologies.",
  },
  {
    heading: "6. Revisions and approval",
    body: "Each project phase includes a defined number of revision rounds as specified in your SOW. Revisions outside this number are chargeable at our current day rate. Design approval at each phase constitutes acceptance and forms the basis for subsequent phases.",
  },
  {
    heading: "7. Cancellation",
    body: "You may cancel a project at any time on 14 days' written notice. You will be liable for work completed up to the cancellation date. If the project has passed the 50% deposit stage, the deposit is non-refundable.",
  },
  {
    heading: "8. Limitation of liability",
    body: `${SITE.name}'s total liability under any engagement is limited to the fees paid by you for that engagement. We are not liable for indirect, consequential, or incidental damages including lost profits. Nothing in this clause limits liability for fraud or death/injury caused by negligence.`,
  },
  {
    heading: "9. Governing law",
    body: `These terms are governed by the laws of ${LEGAL_ENTITY.jurisdiction}. Any disputes shall be subject to the exclusive jurisdiction of the courts of ${LEGAL_ENTITY.jurisdiction}.`,
  },
  {
    heading: "10. Changes to these terms",
    body: "We may update these terms from time to time. Changes will be communicated via email to active clients. Continued engagement after notice of changes constitutes acceptance.",
  },
];

export default function TermsPage() {
  return (
    <SiteShell>
      <div className="pt-32 pb-[var(--spacing-section)]">
        <div className="mx-auto max-w-3xl px-5 md:px-8">
          <div className="mb-12">
            <h1
              className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)]"
              style={{ fontSize: "var(--fs-3xl)", lineHeight: 1.05, letterSpacing: "-0.04em" }}
            >
              Terms of Service
            </h1>
            <p className="mt-4 text-[var(--text-secondary)] text-[length:var(--fs-sm)]">
              Last updated: January 2026
            </p>
          </div>

          <div className="flex flex-col gap-10">
            {SECTIONS.map((section) => (
              <section key={section.heading} aria-labelledby={section.heading.replace(/\s+/g, "-").toLowerCase()}>
                <h2
                  id={section.heading.replace(/\s+/g, "-").toLowerCase()}
                  className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] text-[length:var(--fs-lg)] mb-3"
                >
                  {section.heading}
                </h2>
                <p className="text-[var(--text-secondary)] text-[length:var(--fs-base)] leading-relaxed">
                  {section.body}
                </p>
              </section>
            ))}
          </div>

          <div className="mt-14 pt-10 border-t border-[var(--border-subtle)]">
            <p className="text-[var(--text-tertiary)] text-[length:var(--fs-sm)]">
              Questions? Contact us at{" "}
              <a
                href={`mailto:${SITE.contact.legal}`}
                className="text-[var(--accent-text)] underline"
              >
                {SITE.contact.legal}
              </a>
            </p>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
