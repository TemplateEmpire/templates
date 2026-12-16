/* DEMO_CONTENT
 * Motif — Privacy Policy.
 *
 * The copy below is illustrative and does NOT constitute legal advice.
 * Before publishing, have this page reviewed by a qualified solicitor.
 *
 * Vendor placeholders appearing below ("[your analytics provider]",
 * "[your hosting provider]", "[your payments provider]") must be replaced
 * with the actual processors YOUR studio uses, with their real privacy
 * URLs, before publishing.
 *
 * All contact details are derived from `SITE` / `LEGAL_ENTITY` /
 * `CONTACT` so developers customising the kit only need to edit `site.ts`.
 */

import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE, LEGAL_ENTITY, CONTACT } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Privacy Policy for ${SITE.name} Studio: how we handle your data.`,
};

const SECTIONS = [
  {
    heading: "1. Information we collect",
    body: "We collect information you provide directly: name, email address, company name, and project details when you contact us via our website or enter into a client engagement. We also collect standard server logs (IP address, browser type, pages visited) to monitor site performance.",
  },
  {
    heading: "2. How we use your information",
    body: "We use the information we collect to respond to enquiries, deliver contracted services, send project updates, and improve our website. We do not sell, trade, or rent your personal information to third parties. We may share anonymised, aggregate data for analytics purposes.",
  },
  {
    heading: "3. Cookies",
    body: "Our website uses essential cookies required for site functionality. We use analytics cookies from [your analytics provider] to understand how visitors use our site. You can disable cookies in your browser settings, though this may affect site functionality.",
  },
  {
    heading: "4. Data retention",
    body: `We retain client project data for the duration of our engagement plus six years for legal and tax purposes. Enquiry data (contact form submissions) is retained for 12 months. You may request deletion of your data at any time by emailing ${CONTACT.general}.`,
  },
  {
    heading: "5. Your rights (UK/EU: GDPR / UK GDPR)",
    body: `Under the UK GDPR and EU GDPR you have the following rights: (1) Right of access: obtain a copy of your personal data and information about how we process it. (2) Right to rectification: correct inaccurate or incomplete data. (3) Right to erasure ("right to be forgotten"): request deletion where data is no longer necessary or unlawfully processed. (4) Right to restriction of processing: limit how we use your data while a complaint is resolved. (5) Right to data portability: receive your data in a structured, machine-readable format. (6) Right to object: object to processing based on legitimate interests or for direct marketing. (7) Rights related to automated decision-making: not be subject to solely automated decisions that produce significant effects (Art. 22 UK GDPR / GDPR), and to request human review. (8) Right to lodge a complaint: complain to the Information Commissioner's Office (ICO) at ico.org.uk or your local EU supervisory authority. To exercise any of these rights, contact us at ${CONTACT.general}.`,
  },
  {
    heading: "5a. Your rights (California: CCPA/CPRA)",
    body: `If you are a California resident, you have the following rights under the California Consumer Privacy Act (CCPA) as amended by the California Privacy Rights Act (CPRA): (1) Right to know: request disclosure of the categories and specific pieces of personal information we have collected, the sources, our business purpose, and the categories of third parties with whom we share it. (2) Right to delete: request deletion of personal information we have collected, subject to certain exceptions. (3) Right to correct: request correction of inaccurate personal information. (4) Right to opt out of sale or sharing. We do not sell personal information. If this changes, you will be able to opt out via our Do Not Sell or Share My Info page. (5) Right to limit use of sensitive personal information: request that we limit use of sensitive personal information to the purposes permitted under CPRA. (6) Right to non-discrimination: we will not discriminate against you for exercising any of these rights. To exercise California rights, contact us at ${CONTACT.general} or visit our /do-not-sell page.`,
  },
  {
    heading: "5b. Do Not Track and Global Privacy Control",
    body: "We recognise the Global Privacy Control (GPC) signal. If your browser or extension sends a GPC signal, we treat it as a valid opt-out of sale and sharing of personal information for California residents. We do not currently respond to browser-level Do Not Track (DNT) signals, as no universal standard has been adopted. For a more precise opt-out, use the GPC signal or visit our /do-not-sell page.",
  },
  {
    heading: "6. Data security",
    body: "We implement industry-standard security measures to protect your data, including encrypted connections (TLS), access controls, and regular security reviews. Client project files are stored on encrypted infrastructure with role-based access.",
  },
  {
    heading: "7. Third-party services",
    body: "We use third-party services that may process your data: [your analytics provider], [your hosting provider], and [your payments provider]. Replace this list with the actual processors YOUR studio uses, with links to each processor's privacy policy, before publishing.",
  },
  {
    heading: "8. Changes to this policy",
    body: "We may update this privacy policy from time to time. Changes will be posted on this page with an updated revision date. For active clients, material changes will be communicated via email.",
  },
  {
    heading: "9. Contact",
    body: `For privacy-related enquiries, contact our data protection lead at ${CONTACT.general} or write to: ${LEGAL_ENTITY.companyName}, ${LEGAL_ENTITY.registeredAddress}, ${LEGAL_ENTITY.jurisdiction}.`,
  },
];

export default function PrivacyPage() {
  return (
    <SiteShell>
      <div className="pt-32 pb-[var(--spacing-section)]">
        <div className="mx-auto max-w-3xl px-5 md:px-8">
          <div className="mb-12">
            <h1
              className="font-[family-name:var(--font-display)] font-bold text-[var(--text-primary)]"
              style={{ fontSize: "var(--fs-3xl)", lineHeight: 1.05, letterSpacing: "-0.04em" }}
            >
              Privacy Policy
            </h1>
            <p className="mt-4 text-[var(--text-secondary)] text-[length:var(--fs-sm)]">
              Last updated: March 2026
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
                href={`mailto:${SITE.contact.privacy}`}
                className="text-[var(--accent-text)] underline"
              >
                {SITE.contact.privacy}
              </a>
            </p>
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
