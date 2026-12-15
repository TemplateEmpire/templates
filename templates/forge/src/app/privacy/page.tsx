/* DEMO_CONTENT */
import type { Metadata } from "next";
import { Eye, Server, Globe, Lock, Shield, Mail } from "lucide-react";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_CONFIG } from "@/lib/site-config";

/* DEMO_CONTENT */

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `Learn how ${SITE_CONFIG.name} collects, uses, and protects your personal information.`,
};

const LAST_UPDATED = "March 24, 2026";

const SECTIONS = [
  {
    id: "collection",
    icon: Eye,
    title: "1. Information We Collect",
    content: [
      {
        subtitle: "Account information",
        text: "When you create an account, we collect your name, email address, and hashed password. If you sign up through enterprise sign-in, we receive the account data your configured provider shares, such as name, email, and profile picture.",
      },
      {
        subtitle: "API & usage data",
        text: `We automatically collect information about how you interact with ${SITE_CONFIG.name}, including API calls made, endpoints accessed, SDK versions, webhook delivery logs, and performance metrics. This helps us improve the platform and debug issues.`,
      },
      {
        subtitle: "Payment information",
        text: "Payment processing is handled by our PCI-DSS-compliant payment provider. We never store your full credit card number, CVV, or bank details. We retain only the last four digits of your card and billing address for receipt purposes.",
      },
      {
        subtitle: "Device & log data",
        text: "We collect IP addresses, browser type, operating system, referral URLs, and device identifiers. Server logs are retained for 30 days and then permanently deleted.",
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
        text: `We use your data to provide, maintain, and improve the ${SITE_CONFIG.name} platform: including routing your API requests, managing your keys, delivering webhook events, and providing support.`,
      },
      {
        subtitle: "Communication",
        text: "We may send transactional emails (API key rotations, billing receipts, incident alerts) and, with your consent, product updates and changelog summaries. You can unsubscribe from marketing emails at any time.",
      },
      {
        subtitle: "Analytics & improvement",
        text: "Aggregated, anonymised usage data helps us understand feature adoption, fix bugs, and prioritise our roadmap. We do not sell individual usage data to third parties.",
      },
      {
        subtitle: "Legal compliance",
        text: "We may process your data to comply with applicable laws, respond to legal requests, or protect our rights and safety.",
      },
    ],
  },
  {
    id: "sharing",
    icon: Globe,
    title: "3. Data Sharing & Third Parties",
    content: [
      {
        subtitle: "Service providers",
        text: "We share data with trusted providers who help us operate, including our cloud infrastructure provider, billing processor, transactional email provider, and platform monitoring service. Each provider is bound by data processing agreements.",
      },
      {
        subtitle: "No selling of data",
        text: "We do not sell, rent, or trade your personal information to advertisers or data brokers. Period.",
      },
      {
        subtitle: "Business transfers",
        text: `If ${SITE_CONFIG.legalEntity.companyName} is acquired or merged, your information may be transferred. We will notify you via email and provide options before any such transfer.`,
      },
    ],
  },
  {
    id: "security",
    icon: Lock,
    title: "4. Security & Data Storage",
    content: [
      {
        subtitle: "Encryption",
        text: "All data is encrypted in transit (TLS 1.3) and at rest (AES-256). API keys are stored using one-way hashing. We never store raw keys after initial generation. Database backups are encrypted and stored in geographically separate regions.",
      },
      {
        subtitle: "Infrastructure",
        text: `${SITE_CONFIG.name} is designed to support SOC 2 Type II and ISO 27001-aligned controls across multiple availability zones. We conduct regular penetration tests and maintain a responsible disclosure programme for security researchers.`,
      },
      {
        subtitle: "Data residency",
        text: "By default, data is stored in our primary hosting region with encrypted replicas in a geographically separate secondary region. Specific regions are listed in the data processing agreement available to enterprise customers, who can also choose alternative data residency for compliance with local regulations.",
      },
    ],
  },
  {
    id: "retention",
    icon: Shield,
    title: "5. Data Retention",
    content: [
      {
        subtitle: "Account data",
        text: "We retain account data for the lifetime of your account plus 90 days post-deletion. This grace period allows account recovery if deletion was accidental.",
      },
      {
        subtitle: "API logs",
        text: "API request and webhook delivery logs follow your plan's retention terms: Free retains events for 7 days, Pro for 90 days, and Enterprise retention is set per contract.",
      },
      {
        subtitle: "Backups",
        text: "Encrypted backups are retained for 30 days and then permanently destroyed. We do not retain backups of deleted accounts beyond the 90-day grace period.",
      },
    ],
  },
  {
    id: "rights",
    icon: Mail,
    title: "6. Your Rights & Choices",
    content: [
      {
        subtitle: "UK / EU GDPR rights (per right, individually)",
        text: `If you are a UK or EU resident, the UK GDPR / EU GDPR grants you the following rights, each exercisable independently by emailing ${SITE_CONFIG.contact.privacy}: (a) right of access: request a copy of the personal data we hold about you (Art 15); (b) right to rectification: correct inaccurate or incomplete data (Art 16); (c) right to erasure / "right to be forgotten": delete your data subject to legal-retention exceptions (Art 17); (d) right to restrict processing: pause our use of your data while a dispute is resolved (Art 18); (e) right to data portability: receive your data in a structured, machine-readable format (JSON) (Art 20); (f) right to object: object to processing based on legitimate interests or for direct marketing (Art 21); (g) right not to be subject to solely automated individual decision-making (including profiling) that produces legal or similarly significant effects: you may request human review of any such decision by contacting us (Art 22); (h) right to withdraw consent: withdraw any consent you previously gave, at any time, without affecting prior lawful processing (Art 7(3)); (i) right to lodge a complaint with a supervisory authority: your local data protection regulator (UK ICO, Irish DPC, German BfDI, etc.) (Art 77). We respond to verifiable requests within 30 days. We do not charge a fee for the first request in any 12-month period.`,
      },
      {
        subtitle: "California CCPA / CPRA rights",
        text: `If you are a California resident, the California Consumer Privacy Act (CCPA) as amended by the California Privacy Rights Act (CPRA) grants you the following rights, exercisable by emailing ${SITE_CONFIG.contact.privacy}: (i) right to know: what categories of personal information we collect, the sources, the business purposes, and the categories of third parties we share it with (Cal. Civ. Code §1798.110); (ii) right to delete: request deletion of personal information we collected from you, subject to statutory exceptions (§1798.105); (iii) right to correct: correct inaccurate personal information (§1798.106); (iv) right to opt out of sale or sharing: direct us to stop selling or sharing your personal information for cross-context behavioural advertising (§1798.120 / §1798.121). See our /do-not-sell/ page for manual opt-out instructions and Global Privacy Control handling when optional analytics are enabled. (v) right to limit use of sensitive personal information: direct us to limit use of sensitive PI to what is necessary to provide the service (§1798.121). (vi) right of non-discrimination: you will not receive a different price or quality of service for exercising any of the above (§1798.125). We respond to verifiable consumer requests within 15 business days (CPRA) or 45 days (CCPA original framework), whichever applies; the timer starts when we receive enough information to verify your identity.`,
      },
      {
        subtitle: "Other US states (Colorado, Connecticut, Virginia, Texas, +)",
        text: `Residents of Colorado (CPA), Connecticut (CTDPA), Virginia (VCDPA), Texas (TDPSA), and other states with comprehensive privacy statutes have rights closely modelled on California's framework, access, delete, correct, opt out of targeted advertising / sale / profiling, and appeal a denial of any of the above. Email ${SITE_CONFIG.contact.privacy} to exercise these rights; please state which state you are a resident of so we can apply the correct statutory deadlines.`,
      },
      {
        subtitle: "Account export & deletion (universal)",
        text: "Account exports are delivered as JSON files containing profile, workspace, API key metadata, webhook configuration, and billing records. Deletion requests are completed within 30 days unless legal retention obligations require a longer period.",
      },
      {
        subtitle: "Do Not Track (DNT) and Global Privacy Control (GPC)",
        text: SITE_CONFIG.cookieConsent.enabled
          ? `We honour Global Privacy Control (GPC) as a browser-level opt-out: when your browser sends GPC, our cookie-consent banner auto-rejects non-essential cookies. The legacy Do Not Track header is no longer maintained by major browser vendors and is not a uniformly-defined opt-out signal under current US state privacy laws. If you want to opt out of analytics processing, decline non-essential cookies in our consent banner or send a request to ${SITE_CONFIG.contact.privacy}.`
          : "This site does not load optional analytics or marketing cookies while cookie consent is disabled. If optional tracking is enabled later, the consent layer should honour Global Privacy Control before those scripts load.",
      },
      {
        subtitle: "Cookies",
        text: SITE_CONFIG.cookieConsent.enabled
          ? "We use essential cookies for authentication and preferences. Optional analytics, marketing, and functional cookies are only set with your explicit consent via the cookie banner. See our /cookie-policy/ for the per-cookie inventory."
          : "This site uses essential authentication and preference cookies only. Optional analytics or marketing cookies should be gated behind explicit consent before launch.",
      },
    ],
  },
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content">
        {/* Hero */}
        <section className="border-b border-[var(--border-primary)] bg-[var(--bg-base)] px-4 py-24 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <p className="font-mono text-xs text-[var(--brand-accent)]">{"// legal"}</p>
            <h1 className="mt-3 text-4xl font-bold tracking-tight text-[var(--text-primary)]">Privacy Policy</h1>
            <p className="mt-4 text-sm text-[var(--text-tertiary)]">Last updated: {LAST_UPDATED}</p>
            <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)]">
              This policy describes how {SITE_CONFIG.legalEntity.companyName} collects, uses, and protects your personal information when
              you use the {SITE_CONFIG.name}
              platform.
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
                <div className="space-y-6">
                  {section.content.map((item) => (
                    <div key={item.subtitle}>
                      <h3 className="mb-1 text-sm font-semibold text-[var(--text-primary)]">{item.subtitle}</h3>
                      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{item.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {/* Contact card */}
            <div className="rounded-2xl border border-[var(--border-primary)] bg-[var(--bg-surface)]/70 p-8 text-center">
              <h2 className="mb-2 text-lg font-semibold text-[var(--text-primary)]">Questions about your privacy?</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Contact our privacy team at{" "}
                <a
                  href={`mailto:${SITE_CONFIG.contact.privacy}`}
                  className="text-[var(--brand-accent)] underline decoration-[var(--brand-accent)]/40 underline-offset-2"
                >
                  {SITE_CONFIG.contact.privacy}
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
