/* DEMO_CONTENT */

import type { Metadata } from "next";
import { FileText, ShieldCheck, Scale, CreditCard, Ban, Key, RefreshCw, Gavel } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_CONFIG } from "@/lib/site-config";

/* DEMO_CONTENT */

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms governing your use of the ${SITE_CONFIG.name} developer platform, APIs, and SDKs.`,
};

const LAST_UPDATED = "March 24, 2026";

const SECTIONS = [
  {
    id: "acceptance",
    icon: FileText,
    title: "1. Acceptance of Terms",
    paragraphs: [
      `By accessing or using the ${SITE_CONFIG.name} platform, APIs, or SDKs (the "Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, do not use the Service.`,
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
      `You may use the Service for lawful purposes consistent with these Terms. You retain ownership of all data you transmit through the ${SITE_CONFIG.name} platform, including API payloads, webhook configurations, and uploaded documents.`,
      "You agree not to: (a) reverse-engineer, decompile, or attempt to extract source code from the Service; (b) use the Service to transmit malware or conduct denial-of-service attacks; (c) circumvent rate limits, including by rotating API keys; (d) resell or redistribute access to the Service without authorisation; or (e) use automated tools to scrape or bulk-extract data from the Service.",
      "We may establish and enforce usage limits (API calls, storage, webhook deliveries) based on your subscription tier. Exceeding these limits may result in HTTP 429 responses or temporary suspension of access.",
    ],
  },
  {
    id: "api",
    icon: Key,
    title: "4. API Usage & Rate Limits",
    paragraphs: [
      "Your plan determines your API rate limits and included usage. Rate limit headers are included in every API response so you can monitor consumption programmatically.",
      "If you exceed your plan's rate limits, requests will receive HTTP 429 responses with a Retry-After header. Sustained or deliberate abuse of rate limits, including key rotation to circumvent them, constitutes a breach of these Terms.",
      "We reserve the right to throttle or suspend API access if usage patterns suggest abuse, compromise, or risk to the platform's stability.",
    ],
  },
  {
    id: "billing",
    icon: CreditCard,
    title: "5. Billing & Payments",
    paragraphs: [
      "Paid plans renew monthly in USD unless an order form states otherwise. Checkout displays the subscription price, taxes, and any required fees before purchase.",
      "You may cancel a subscription from the billing page before the next renewal date. Access continues until the end of the paid billing period, after which the workspace moves to the Free plan limits.",
      "Refunds are available within 14 days of purchase if you have made fewer than 1,000 API calls on the plan. After this window, or if usage exceeds this threshold, refunds are at our discretion. Enterprise contracts follow the refund terms specified in the individual agreement.",
      "We reserve the right to change pricing with at least 30 days' notice. Price changes apply to the next billing cycle, not retroactively.",
    ],
  },
  {
    id: "ip",
    icon: Ban,
    title: "6. Intellectual Property",
    paragraphs: [
      `The ${SITE_CONFIG.name} platform, including its design, code, brand assets, APIs, SDKs, and documentation, is the intellectual property of ${SITE_CONFIG.legalEntity.companyName}. These Terms do not grant you any ownership rights in the Service.`,
      "You retain full ownership of the data you transmit through and create using the Service. By using the Service, you grant us a limited licence to process your data solely to deliver the Service to you.",
      "Feedback, suggestions, and feature requests you submit may be used by us without obligation to compensate you, unless otherwise agreed in writing.",
    ],
  },
  {
    id: "liability",
    icon: RefreshCw,
    title: "7. Limitation of Liability",
    paragraphs: [
      'THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.',
      "TO THE MAXIMUM EXTENT PERMITTED BY LAW, OUR TOTAL LIABILITY FOR ANY CLAIMS ARISING FROM YOUR USE OF THE SERVICE SHALL NOT EXCEED THE AMOUNT YOU PAID US IN THE 12 MONTHS PRECEDING THE CLAIM.",
      "We are not liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or goodwill, arising from your use of the Service.",
    ],
  },
  {
    id: "general",
    icon: Gavel,
    title: "8. General Provisions",
    paragraphs: [
      `IMPORTANT NOTICE: ARBITRATION AGREEMENT, CLASS ACTION WAIVER, AND JURY TRIAL WAIVER. The dispute-resolution clause below requires you to resolve disputes through individual binding arbitration rather than in court, waives your right to participate in a class, collective, or representative action, and waives your right to a jury trial. You may opt out of this arbitration agreement by sending written notice to ${SITE_CONFIG.contact.legal} within 30 days of first accepting these Terms. If you opt out, neither you nor we will be bound by the arbitration provisions, but the remainder of these Terms will continue to apply.`,
      `These Terms are governed by the laws of ${SITE_CONFIG.legalEntity.jurisdiction}, without regard to conflict of law principles. Any disputes shall be resolved through binding arbitration in accordance with the rules of a recognised arbitration body in that jurisdiction.`,
      "If any provision of these Terms is found to be unenforceable, the remaining provisions will continue in full force and effect.",
      `These Terms, together with the Privacy Policy, constitute the entire agreement between you and ${SITE_CONFIG.legalEntity.companyName} regarding the Service and supersede all prior agreements.`,
    ],
  },
];

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        {/* Hero */}
        <section className="border-b border-[var(--border-primary)] bg-[var(--bg-base)] px-4 py-24 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-xs text-[var(--brand-accent)]">{"// legal"}</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-[var(--text-primary)]">Terms of Service</h1>
            <p className="mt-4 text-sm text-[var(--text-tertiary)]">Last updated: {LAST_UPDATED}</p>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
              These terms govern your access to and use of the {SITE_CONFIG.name} platform, APIs, and SDKs. Please read them carefully.
            </p>
          </div>
        </section>

        {/* Table of Contents */}
        <section className="px-4 py-12 sm:px-6 lg:px-8">
          <nav className="mx-auto max-w-3xl rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/70 p-6">
            <p className="mb-3 font-mono text-xs font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">Contents</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {SECTIONS.map((s) => (
                <a
                  key={s.id}
                  href={`#${s.id}`}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
                >
                  <s.icon className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
                  {s.title}
                </a>
              ))}
            </div>
          </nav>
        </section>

        {/* Sections */}
        <section className="px-4 pb-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl space-y-16">
            {SECTIONS.map((section) => (
              <div key={section.id} id={section.id} className="scroll-mt-24">
                <div className="mb-6 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/80">
                    <section.icon className="h-4 w-4 text-[var(--brand-accent)]" />
                  </div>
                  <h2 className="text-xl font-semibold tracking-tight text-[var(--text-primary)]">{section.title}</h2>
                </div>
                <div className="space-y-4">
                  {section.paragraphs.map((para, j) => (
                    <p key={j} className="text-sm leading-relaxed text-[var(--text-secondary)]">
                      {para}
                    </p>
                  ))}
                </div>
              </div>
            ))}

            {/* Contact card */}
            <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/70 p-8 text-center">
              <h2 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">Questions about these terms?</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Contact our legal team at{" "}
                <a
                  href={`mailto:${SITE_CONFIG.contact.legal}`}
                  className="text-[var(--brand-accent)] underline decoration-[var(--brand-accent)]/40 underline-offset-2"
                >
                  {SITE_CONFIG.contact.legal}
                </a>
              </p>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
