import type { Metadata } from "next";
import { FileText, Scale, ShieldCheck, CreditCard, AlertTriangle, Ban, RefreshCw, Gavel } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

/* DEMO_CONTENT
 * Sample Terms of Service content for demonstration purposes.
 * CONSULT YOUR LEGAL TEAM before publishing — review against your actual
 * service offering. Replace every brand reference via SITE_CONFIG.
 */

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `The terms governing your use of ${SITE_CONFIG.name}, including user accounts, acceptable use, billing, intellectual property, disclaimers, and dispute resolution.`,
};

// Update on every policy revision. Defaults to an obvious-fake placeholder
// so an unedited build is visibly wrong rather than plausibly out of date.
const LAST_UPDATED = "8 May 2026";

const SECTIONS = [
  {
    id: "acceptance",
    icon: FileText,
    title: "1. Acceptance of Terms",
    paragraphs: [
      `By accessing or using ${SITE_CONFIG.name} (the "Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, do not use the Service.`,
      "We may update these Terms from time to time. We will notify you of material changes via email or an in-app banner at least 30 days before they take effect. Your continued use of the Service after the effective date constitutes acceptance of the updated Terms.",
      "If you are using the Service on behalf of an organisation, you represent that you have the authority to bind that organisation to these Terms.",
    ],
  },
  {
    id: "accounts",
    icon: ShieldCheck,
    title: "2. Accounts & Access",
    paragraphs: [
      "You must provide accurate, complete information when creating an account. You are responsible for maintaining the security of your account credentials and for all activity under your account.",
      "You must be at least 18 years old (or the age of majority in your jurisdiction) to use the Service. If we learn that an account holder is under this age, we will terminate the account.",
      "We reserve the right to suspend or terminate accounts that violate these Terms, engage in fraudulent activity, or remain inactive for more than 12 consecutive months.",
    ],
  },
  {
    id: "usage",
    icon: Scale,
    title: "3. Acceptable Use",
    paragraphs: [
      `You may use the Service for lawful purposes consistent with these Terms. You retain ownership of all content you create using ${SITE_CONFIG.name}.`,
      "You agree not to: (a) reverse-engineer, decompile, or attempt to extract source code from the Service; (b) use the Service to generate content that violates applicable laws; (c) circumvent rate limits, authentication, or security measures; (d) resell or redistribute access to the Service without authorisation; or (e) use automated tools to scrape or bulk-extract data from the Service.",
      "We may establish and enforce usage limits based on your subscription tier. Exceeding these limits may result in throttling or temporary suspension of access.",
    ],
  },
  {
    id: "billing",
    icon: CreditCard,
    title: "4. Billing & Payments",
    paragraphs: [
      "Paid plans are billed in advance on a monthly or annual cycle. Prices are listed in GBP and exclude applicable taxes, which will be calculated at checkout based on your billing address.",
      "You may cancel your subscription at any time from Settings > Billing. Cancellations take effect at the end of the current billing period.",
      "Refunds are available within 14 days of purchase if you have used less than 50 bookings on the plan. After that window, refunds are at our discretion.",
      "We reserve the right to change pricing with at least 30 days' notice. Price changes apply to the next billing cycle, not retroactively.",
    ],
  },
  {
    id: "liability",
    icon: AlertTriangle,
    title: "5. Disclaimers & Limitations",
    paragraphs: [
      "THE SERVICE IS PROVIDED \"AS IS\" AND \"AS AVAILABLE\" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.",
      "TO THE MAXIMUM EXTENT PERMITTED BY LAW, OUR TOTAL LIABILITY FOR ANY CLAIMS ARISING FROM YOUR USE OF THE SERVICE SHALL NOT EXCEED THE AMOUNT YOU PAID US IN THE 12 MONTHS PRECEDING THE CLAIM.",
      "We are not liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or goodwill, arising from your use of the Service.",
    ],
  },
  {
    id: "ip",
    icon: Ban,
    title: "6. Intellectual Property",
    paragraphs: [
      `${SITE_CONFIG.name}, including its design, code, brand assets, and documentation, is the intellectual property of ${SITE_CONFIG.legalEntity.companyName}. These Terms do not grant you any ownership rights in the Service.`,
      "You retain full ownership of the content you input and create through the Service. By using the Service, you grant us a limited license to process your content solely to deliver the Service to you.",
      "Feedback, suggestions, and feature requests you submit may be used by us without obligation to compensate you, unless otherwise agreed in writing.",
    ],
  },
  {
    id: "termination",
    icon: RefreshCw,
    title: "7. Termination",
    paragraphs: [
      "Either party may terminate these Terms at any time. You may terminate by deleting your account from Settings.",
      "We may suspend or terminate your access immediately if you breach these Terms, if required by law, or if we discontinue the Service.",
      "Upon termination, your right to use the Service ceases immediately. We will make your data available for export for 30 days following termination.",
    ],
  },
  {
    id: "general",
    icon: Gavel,
    title: "8. General Provisions",
    paragraphs: [
      `These Terms are governed by the laws of ${SITE_CONFIG.legalEntity.jurisdiction}, without regard to conflict-of-law principles. UK and EU consumers retain their statutory rights under applicable consumer-protection legislation, including the right to bring proceedings in their local courts where required by law.`,
      "If any provision of these Terms is found to be unenforceable, the remaining provisions will continue in full force and effect.",
      `These Terms, together with the Privacy Policy, constitute the entire agreement between you and ${SITE_CONFIG.legalEntity.companyName} regarding the Service and supersede all prior agreements.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">
      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.5, 0.35]} intensity={0.09} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Legal
          </p>
          <h1 className="mb-4 font-display text-4xl font-semibold tracking-tight md:text-5xl">
            Terms of Service
          </h1>
          <p className="text-sm text-(--text-secondary)">
            Last updated: {LAST_UPDATED}
          </p>
        </div>
      </section>

      {/* Table of Contents */}
      <section className="px-6 pb-12">
        <nav className="mx-auto max-w-3xl rounded-2xl border border-tint/8 bg-(--bg-surface) p-6 animate-enter">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">Contents</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-(--text-secondary) transition-colors hover:bg-tint/5 hover:text-(--text-primary)">
                <s.icon className="h-3.5 w-3.5 text-(--brand-accent-text)" />
                {s.title}
              </a>
            ))}
          </div>
        </nav>
      </section>

      {/* Sections */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-3xl space-y-16">
          {SECTIONS.map((section) => (
            <div key={section.id} id={section.id}>
              <div className="mb-6 flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--brand-accent)/10">
                  <section.icon className="h-4.5 w-4.5 text-(--brand-accent-text)" />
                </div>
                <h2 className="font-display text-xl font-semibold tracking-tight md:text-2xl">{section.title}</h2>
              </div>
              <div className="space-y-4">
                {section.paragraphs.map((para, j) => (
                  <p key={j} className="text-sm leading-relaxed text-(--text-secondary)">{para}</p>
                ))}
              </div>
            </div>
          ))}

          {/* Contact */}
          <div className="rounded-2xl border border-tint/8 bg-(--bg-surface) p-8 text-center">
            <h2 className="mb-2 text-lg font-semibold text-(--text-primary)">Questions about these terms?</h2>
            <p className="mb-4 text-sm text-(--text-secondary)">
              Contact our legal team at{" "}
              <a href={`mailto:${SITE_CONFIG.contact.legal}`} className="text-(--brand-accent-text) underline decoration-current/40 underline-offset-2">{SITE_CONFIG.contact.legal}</a>
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
