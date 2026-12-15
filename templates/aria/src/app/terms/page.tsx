/* DEMO_CONTENT */
/*
 * This page contains sample legal boilerplate for demonstration only.
 * CONSULT YOUR LEGAL TEAM before publishing. These terms are not legal advice.
 * Replace every reference to the demo brand with your own via SITE_CONFIG.
 */
import type { Metadata } from "next";
import { FileText, Scale, ShieldCheck, CreditCard, AlertTriangle, Ban, RefreshCw, Gavel } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";


const LAST_UPDATED = "January 15, 2025";

const SECTIONS = [
  {
    id: "acceptance",
    icon: FileText,
    title: "1. Acceptance of Terms",
    paragraphs: [
      `By accessing or using ${SITE_CONFIG.name} (the "Service"), you agree to be bound by these Terms of Service ("Terms"). If you do not agree to these Terms, do not use the Service.`,
      "We may update these Terms from time to time. We will provide at least 30 days' notice of material changes via email and a banner in the product. Continued use after the effective date constitutes acceptance.",
      "If you are using the Service on behalf of an organization, you represent that you have the authority to bind that organization to these Terms.",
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
      `You may use the Service for lawful purposes consistent with these Terms. You retain ownership of all content you create using ${SITE_CONFIG.name}, including prompts, outputs, and uploaded documents.`,
      "You agree not to: (a) reverse-engineer, decompile, or attempt to extract source code from the Service; (b) use the Service to generate content that violates applicable laws; (c) circumvent rate limits, authentication, or security measures; (d) resell or redistribute access to the Service without authorization; or (e) use automated tools to scrape or bulk-extract data from the Service.",
      "We may establish and enforce usage limits (API calls, storage, tokens) based on your subscription tier. Exceeding these limits may result in throttling or temporary suspension of access.",
    ],
  },
  {
    id: "billing",
    icon: CreditCard,
    title: "4. Billing & Payments",
    paragraphs: [
      "Paid plans are billed in advance on a monthly or annual cycle. Before a customer commits to purchase, your checkout must show the total payable price for the configured jurisdiction, including any mandatory taxes or fees.",
      "You may cancel your subscription at any time from the Billing settings. Cancellation takes effect at the end of your current billing period; no further charges apply.",
      "Trials can be upgraded or downgraded from the workspace billing page. Enterprise contracts, refunds, and service credits are handled under the signed order form or master services agreement.",
      "We will provide at least 30 days' notice before pricing changes affect an existing paid subscription. Tax treatment is calculated at checkout based on your billing address and applicable law.",
    ],
  },
  {
    id: "ai",
    icon: AlertTriangle,
    title: "5. AI Content & Limitations",
    paragraphs: [
      `AI-generated content may be inaccurate, incomplete, or biased. You are solely responsible for reviewing, validating, and using any output from the Service. ${SITE_CONFIG.name} is not a substitute for professional medical, legal, financial, or safety advice.`,
      "The Service routes your prompts to third-party AI model providers that you select or that are enabled in your workspace. Each provider has its own usage policy that applies to content you generate through that provider; it is your responsibility to comply with the terms of whichever provider handles your requests.",
      "We do not guarantee the availability or performance of any specific AI model. Models may be updated, deprecated, or removed at the provider's discretion.",
    ],
  },
  {
    id: "ip",
    icon: Ban,
    title: "6. Intellectual Property",
    paragraphs: [
      `The Service, including its design, code, brand assets, and documentation, is the intellectual property of ${SITE_CONFIG.legalEntity.companyName}. These Terms do not grant you any ownership rights in the Service.`,
      "You retain full ownership of the content you input and create through the Service. By using the Service, you grant us a limited license to process your content solely to deliver the Service to you.",
      "Feedback, suggestions, and feature requests you submit may be used by us without obligation to compensate you, unless otherwise agreed in writing.",
    ],
  },
  {
    id: "liability",
    icon: RefreshCw,
    title: "7. Limitation of Liability",
    paragraphs: [
      "THE SERVICE IS PROVIDED \"AS IS\" AND \"AS AVAILABLE\" WITHOUT WARRANTIES OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, OR NON-INFRINGEMENT.",
      "TO THE MAXIMUM EXTENT PERMITTED BY LAW, OUR TOTAL LIABILITY FOR ANY CLAIMS ARISING FROM YOUR USE OF THE SERVICE SHALL NOT EXCEED THE AMOUNT YOU PAID US IN THE 12 MONTHS PRECEDING THE CLAIM.",
      "We are not liable for any indirect, incidental, special, consequential, or punitive damages, including loss of profits, data, or goodwill, arising from your use of the Service.",
    ],
  },
  {
    id: "general",
    icon: Gavel,
    title: "8. General Provisions",
    paragraphs: [
      "IMPORTANT NOTICE: ARBITRATION AGREEMENT, CLASS ACTION WAIVER, AND JURY TRIAL WAIVER. The dispute-resolution clause below requires you to resolve disputes through individual binding arbitration rather than in court, waives your right to participate in a class, collective, or representative action, and waives your right to a jury trial. You may opt out of this arbitration agreement by sending written notice to the address listed in our registered-entity block within 30 days of first accepting these Terms. If you opt out, neither you nor we will be bound by the arbitration provisions, but the remainder of these Terms will continue to apply.",
      `These Terms are governed by the laws of ${SITE_CONFIG.legalEntity.jurisdiction}, without regard to conflict of law principles. Any disputes shall be resolved through binding arbitration in accordance with the rules of a recognised arbitration body in that jurisdiction.`,
      "If any provision of these Terms is found to be unenforceable, the remaining provisions will continue in full force and effect.",
      `These Terms, together with the Privacy Policy, constitute the entire agreement between you and ${SITE_CONFIG.legalEntity.companyName} regarding the Service and supersede all prior agreements.`,
    ],
  },
];

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "The terms and conditions governing your use of our services.",
};

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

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
          <h1 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Terms of Service
          </h1>
          <p className="text-sm text-(--text-secondary)">
            Last updated: {LAST_UPDATED}
          </p>
        </div>
      </section>

      {/* Table of Contents */}
      <section className="px-6 pb-12">
        <nav className="mx-auto max-w-3xl rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6 animate-enter">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">Contents</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-(--text-secondary) transition-colors hover:bg-(--glass-5) hover:text-(--text-primary)">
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
                <h2 className="font-display text-xl font-normal tracking-tight md:text-2xl">{section.title}</h2>
              </div>
              <div className="space-y-4">
                {section.paragraphs.map((para, j) => (
                  <p key={j} className="text-sm leading-relaxed text-(--text-secondary)">{para}</p>
                ))}
              </div>
            </div>
          ))}

          {/* Contact */}
          <div className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-8 text-center">
            <h2 className="mb-2 text-lg font-semibold text-(--text-primary)">Questions about these terms?</h2>
            <p className="mb-4 text-sm text-(--text-secondary)">
              Contact our legal team at{" "}
              <a href={`mailto:${SITE_CONFIG.contact.legal}`} className="text-(--brand-accent-text) underline decoration-current/40 underline-offset-2">{SITE_CONFIG.contact.legal}</a>
              {" "}or write to {SITE_CONFIG.legalEntity.registeredAddress}.
            </p>
          </div>
        </div>
      </section>

      </main>
      <Footer />
    </>
  );
}
