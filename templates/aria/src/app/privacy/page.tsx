/* DEMO_CONTENT */
/* This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
import type { Metadata } from "next";
import { Shield, Lock, Eye, Server, Globe, Mail } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";


const LAST_UPDATED = "January 15, 2025";

const SECTIONS = [
  {
    id: "collection",
    icon: Eye,
    title: "1. Information We Collect",
    content: [
      {
        // DEMO: edit the third-party provider list below to match the OAuth
        // providers your production deployment actually supports.
        subtitle: "Account information",
        text: "When you create an account, we collect your name, email address, and hashed password. If you sign up through a configured third-party identity provider, we receive your name, email, and profile picture from that provider.",
      },
      {
        subtitle: "Usage data",
        text: `We automatically collect information about how you interact with ${SITE_CONFIG.name}, including prompts sent, models selected, features used, timestamps, and performance metrics. This helps us improve the product and debug issues.`,
      },
      {
        subtitle: "Payment information",
        text: "Payments are processed by our payments provider. We receive a tokenised reference and the last four digits of your card; we do not store full card numbers. Receipts and tax records are retained for seven years for accounting purposes.",
      },
      {
        subtitle: "Device & log data",
        text: "We collect IP address, browser fingerprint, page paths, and authentication events. Logs are retained for 90 days for security and 13 months for billing reconciliation, then permanently deleted.",
      },
    ],
  },
  {
    id: "use",
    icon: Server,
    title: "2. How We Use Your Information",
    content: [
      {
        subtitle: "Service delivery",
        text: `We use your data to provide, maintain, and improve ${SITE_CONFIG.name}, including processing your AI prompts, managing your account, and delivering support.`,
      },
      {
        subtitle: "Communication",
        text: "We may send transactional emails (password resets, billing receipts) and, with your consent, product updates and tips. You can unsubscribe from marketing emails at any time.",
      },
      {
        subtitle: "Analytics & improvement",
        text: "Aggregated, anonymized usage data helps us understand feature adoption, fix bugs, and prioritize our roadmap. We do not sell individual usage data to third parties.",
      },
      {
        subtitle: "Legal compliance",
        text: "We may process your data to comply with applicable laws, respond to legal requests, or protect our rights and safety.",
      },
    ],
  },
  {
    id: "ai",
    icon: Shield,
    title: "3. AI-Specific Data Practices",
    content: [
      {
        subtitle: "Prompt data",
        text: "Prompts and AI outputs are processed by our model providers under contractual data-protection terms that prohibit training on customer data. Inference logs are retained for 30 days for abuse prevention and then permanently deleted.",
      },
      {
        subtitle: "Model providers",
        text: "When you select a third-party AI model provider, your prompt is forwarded to that provider under their respective data-processing terms. We recommend reviewing each provider's privacy policy before routing sensitive content through external models.",
      },
      {
        subtitle: "RAG documents",
        text: "Uploaded knowledge-base documents are encrypted, permission-scoped to the workspace, and indexed into a dedicated retrieval store. Deleted documents are removed from active retrieval immediately and purged from backups on the next retention cycle.",
      },
    ],
  },
  {
    id: "sharing",
    icon: Globe,
    title: "4. Data Sharing & Third Parties",
    content: [
      {
        subtitle: "Service providers",
        text: "Our current sub-processor list is published at /security/sub-processors and updated within 7 days of any change. We use a Data Processing Agreement with every sub-processor and use Standard Contractual Clauses for any transfer outside the UK/EU.",
      },
      {
        subtitle: "No selling of data",
        text: "We do not sell, rent, or trade your personal information to advertisers or data brokers. Period.",
      },
      {
        subtitle: "Business transfers",
        text: `If ${SITE_CONFIG.name} is acquired or merged, your information may be transferred. We will notify you via email and provide options before any such transfer.`,
      },
    ],
  },
  {
    id: "security",
    icon: Lock,
    title: "5. Security & Data Storage",
    content: [
      {
        subtitle: "Encryption",
        text: "Data in transit is protected by TLS 1.3. Data at rest is encrypted with AES-256. Backups are encrypted with a separate key hierarchy from production. Keys are rotated annually or on suspected compromise.",
      },
      {
        subtitle: "Infrastructure",
        text: `${SITE_CONFIG.name}'s architecture is designed to support common compliance frameworks. We run annual penetration testing, maintain a responsible-disclosure process, and make attestation reports available to Enterprise customers under NDA.`,
      },
      {
        subtitle: "Data residency",
        text: "Customer data is stored in your selected region (UK, EU-West, or US-East). Backups stay within the same region. Customers may request a data export or deletion at any time from the Workspace settings.",
      },
    ],
  },
  {
    id: "rights",
    icon: Mail,
    title: "6. Your Rights & Choices (UK & EU GDPR)",
    content: [
      { subtitle: "Right of access", text: `You may request a copy of the personal data we hold about you. Email ${SITE_CONFIG.contact.privacy} and we will respond within one calendar month.` },
      { subtitle: "Right to rectification", text: "You may correct inaccurate or incomplete personal data we hold." },
      { subtitle: "Right to erasure (\"right to be forgotten\")", text: "You may request deletion of your personal data where we no longer need it for the purpose collected, you withdraw consent, or you object to processing without overriding legitimate grounds." },
      { subtitle: "Right to restrict processing", text: "You may ask us to suspend processing while we verify a request or evaluate an objection." },
      { subtitle: "Right to data portability", text: "You may receive the personal data you have provided to us in a structured, machine-readable format and ask us to transmit it to another controller." },
      { subtitle: "Right to object", text: "You may object to processing based on legitimate interests, including direct marketing and profiling." },
      { subtitle: "Rights related to automated decision-making", text: "You may ask for human review of decisions based solely on automated processing where those decisions produce legal or similarly significant effects." },
      { subtitle: "Right to lodge a complaint", text: "You may complain to a supervisory authority: in the UK, the Information Commissioner's Office at ico.org.uk; in the EU, your local DPA." },
    ],
  },
  {
    id: "us-state-rights",
    icon: Mail,
    title: "7. Your Rights (California & US State Privacy Laws)",
    content: [
      { subtitle: "Right to know", text: "California (CCPA/CPRA), Colorado, Connecticut, Texas, Virginia, and other US states with comprehensive privacy laws give residents the right to know what personal information we collect, the categories of sources, and the categories of third parties with whom we share it." },
      { subtitle: "Right to delete", text: "You may request deletion of personal information we have collected from you, subject to limited exceptions (e.g. transactions in progress, legal compliance)." },
      { subtitle: "Right to correct", text: "You may request correction of inaccurate personal information." },
      { subtitle: "Right to opt out of sale or sharing", text: "If we sell or share your personal information for cross-context behavioural advertising, you may opt out via our \"Do Not Sell or Share My Personal Information\" page (linked in the footer when applicable). We honour the Global Privacy Control browser signal as a universal opt-out." },
      { subtitle: "Right to limit use of sensitive PI", text: "You may direct us to limit use of sensitive personal information to only what is necessary to provide the goods or services you requested." },
      { subtitle: "Non-discrimination", text: "We will not discriminate against you for exercising any privacy right." },
      { subtitle: "Verification", text: "Verifiable consumer requests may require us to confirm your identity. CPRA gives us up to 45 days (extendable to 90)." },
    ],
  },
  {
    id: "do-not-track",
    icon: Globe,
    title: "8. Do Not Track Signals (CalOPPA)",
    content: [
      { subtitle: "Our response", text: "Some browsers transmit \"Do Not Track\" (DNT) signals. There is no industry consensus on how DNT should be honoured. We treat DNT as a request to disable analytics and behavioural-advertising cookies; functional and essential cookies continue to operate." },
      { subtitle: "Global Privacy Control", text: "We honour the Global Privacy Control (GPC) signal as a universal opt-out from sale or sharing of personal information, as required by California, Colorado, Connecticut, and other US states." },
    ],
  },
  {
    id: "cookies",
    icon: Eye,
    title: "9. Cookies",
    content: [
      { subtitle: "Essential cookies", text: "Set automatically; required for authentication, security, and basic site function. You cannot opt out without breaking the site." },
      { subtitle: "Optional cookies", text: "Analytics, marketing, and functional cookies are only set with your consent (see our cookie banner). You can withdraw consent at any time. Visitors with Global Privacy Control or Do Not Track signals are auto-opted-out." },
    ],
  },
];

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How we collect, use, and protect your personal data.",
};

export default function PrivacyPage() {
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
            Privacy Policy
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
              <div className="space-y-6">
                {section.content.map((item) => (
                  <div key={item.subtitle}>
                    <h3 className="mb-1 text-sm font-semibold text-(--text-primary)">{item.subtitle}</h3>
                    <p className="text-sm leading-relaxed text-(--text-secondary)">{item.text}</p>
                  </div>
                ))}
              </div>
            </div>
          ))}

          {/* Contact */}
          <div className="rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-8 text-center">
            <h2 className="mb-2 text-lg font-semibold text-(--text-primary)">Questions about your privacy?</h2>
            <p className="mb-4 text-sm text-(--text-secondary)">
              Contact our privacy team at{" "}
              <a href={`mailto:${SITE_CONFIG.contact.privacy}`} className="text-(--brand-accent-text) underline decoration-current/40 underline-offset-2">{SITE_CONFIG.contact.privacy}</a>
              {" "}or write to us at {SITE_CONFIG.legalEntity.registeredAddress}.
            </p>
          </div>
        </div>
      </section>

      </main>
      <Footer />
    </>
  );
}
