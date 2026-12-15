/* DEMO_CONTENT
 * Sample privacy-policy content for demonstration purposes.
 * CONSULT YOUR LEGAL TEAM before publishing — review against your actual
 * data flows. Replace every brand reference via SITE_CONFIG.
 */
import type { Metadata } from "next";
import { Lock, Eye, Server, Globe, Mail } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE_CONFIG.name} collects, uses, and protects your personal data. Our full privacy policy under GDPR, UK GDPR, CCPA/CPRA, and other applicable laws.`,
};

// Update on every policy revision. Defaults to an obvious-fake placeholder
// so an unedited build is visibly wrong rather than plausibly out of date.
const LAST_UPDATED = "12 January 2026";

const SECTIONS = [
  {
    id: "collection",
    icon: Eye,
    title: "1. Information We Collect",
    content: [
      { subtitle: "Account information", text: "When you create an account, we collect your name, email address, and hashed password. If you sign up through a third-party provider (Google, GitHub), we receive your name, email, and profile picture from that provider." },
      { subtitle: "Usage data", text: `We automatically collect information about how you interact with ${SITE_CONFIG.name}, including features used, timestamps, and performance metrics. This helps us improve the product and debug issues.` },
      { subtitle: "Payment information", text: "Payment processing is handled by our PCI-DSS-compliant third-party payment processor. We never store your full credit card number, CVV, or bank details. We retain only the last four digits of your card and billing address for receipt purposes." },
      { subtitle: "Device & log data", text: "We collect IP addresses, browser type, operating system, referral URLs, and device identifiers. Server logs are retained for 90 days and then permanently deleted." },
    ],
  },
  {
    id: "use",
    icon: Server,
    title: "2. How We Use Your Information",
    content: [
      { subtitle: "Service delivery", text: `We use your data to provide, maintain, and improve ${SITE_CONFIG.name}, including managing your account and delivering support.` },
      { subtitle: "Communication", text: "We may send transactional emails (password resets, billing receipts) and, with your consent, product updates. You can unsubscribe from marketing emails at any time." },
      { subtitle: "Analytics & improvement", text: "Aggregated, anonymized usage data helps us understand feature adoption, fix bugs, and prioritize our roadmap. We do not sell individual usage data to third parties." },
      { subtitle: "Legal compliance", text: "We may process your data to comply with applicable laws, respond to legal requests, or protect our rights and safety." },
    ],
  },
  {
    id: "sharing",
    icon: Globe,
    title: "3. Data Sharing & Third Parties",
    content: [
      { subtitle: "Service providers", text: "We share data with trusted providers who help us operate, including our payment processor (for billing), our cloud hosting provider (for application hosting and storage), and our transactional email service (for password resets and receipts). Each provider is bound by data processing agreements." },
      { subtitle: "No selling of data", text: "We do not sell, rent, or trade your personal information to advertisers or data brokers." },
      { subtitle: "Business transfers", text: "If the company is acquired or merged, your information may be transferred. We will notify you via email and provide options before any such transfer." },
    ],
  },
  {
    id: "security",
    icon: Lock,
    title: "4. Security & Data Storage",
    content: [
      { subtitle: "Encryption", text: "All data is encrypted in transit (TLS 1.3) and at rest (AES-256). Database backups are encrypted and stored in geographically separate regions." },
      { subtitle: "Infrastructure", text: "Our infrastructure supports continuous security monitoring, evidence collection, and annual third-party audits. We conduct regular penetration tests and maintain a responsible disclosure program." },
      { subtitle: "Data residency", text: "By default, data is stored within our cloud hosting provider's European and North American regions. Enterprise customers can choose alternative data residency for compliance with local regulations.", },
    ],
  },
  {
    id: "rights",
    icon: Mail,
    title: "5. Your Rights & Choices (UK & EU GDPR)",
    content: [
      { subtitle: "Right of access", text: `You may request a copy of the personal data we hold about you. Email ${SITE_CONFIG.contact.privacy} and we will respond within one calendar month.` },
      { subtitle: "Right to rectification", text: "You may correct inaccurate or incomplete personal data we hold." },
      { subtitle: "Right to erasure (\"right to be forgotten\")", text: "You may request deletion of your personal data where we no longer need it for the purpose collected, you withdraw consent, or you object to processing without overriding legitimate grounds." },
      { subtitle: "Right to restrict processing", text: "You may ask us to suspend processing of your data while we verify a request or evaluate an objection." },
      { subtitle: "Right to data portability", text: "You may receive the personal data you have provided to us in a structured, machine-readable format and ask us to transmit it to another controller." },
      { subtitle: "Right to object", text: "You may object to processing based on legitimate interests, including direct marketing and profiling. We will stop processing unless we can demonstrate compelling legitimate grounds that override your rights." },
      { subtitle: "Right to lodge a complaint", text: "You may complain to a supervisory authority: in the UK, the Information Commissioner's Office at ico.org.uk; in the EU, your local DPA." },
      { subtitle: "Right not to be subject to automated decision-making (Art. 22)", text: "You have the right not to be subject to a decision based solely on automated processing, including profiling, that produces legal or similarly significant effects on you, unless it is necessary for a contract, authorised by law, or based on your explicit consent. We use automated processing only for anti-cheat enforcement and fraud detection; these do not produce legal or similarly significant effects without human review." },
      { subtitle: "Cookies", text: "We use essential cookies for authentication and preferences. Optional analytics, marketing, and functional cookies are only set with your consent (see our cookie banner). You can withdraw consent at any time." },
    ],
  },
  {
    id: "us-state-rights",
    icon: Mail,
    title: "6. Your Rights: California & US State Privacy Laws",
    content: [
      { subtitle: "Right to know", text: "California (CCPA/CPRA), Colorado, Connecticut, Texas, Virginia, and other US states with comprehensive privacy laws give residents the right to know what personal information we collect, the categories of sources, and the categories of third parties with whom we share it." },
      { subtitle: "Right to delete", text: "You may request deletion of personal information we have collected from you, subject to limited exceptions (e.g. transactions in progress, legal compliance)." },
      { subtitle: "Right to correct", text: "You may request correction of inaccurate personal information." },
      { subtitle: "Right to opt out of sale or sharing", text: "If we sell or share your personal information for cross-context behavioural advertising, you may opt out via our \"Do Not Sell or Share My Personal Information\" page (linked in the footer when applicable). We honour the Global Privacy Control browser signal as a universal opt-out." },
      { subtitle: "Right to limit use of sensitive PI", text: "You may direct us to limit use of sensitive personal information to only what is necessary to provide the goods or services you requested." },
      { subtitle: "Non-discrimination", text: "We will not discriminate against you for exercising any privacy right (denial of service, different prices, lower quality)." },
      { subtitle: "Verification", text: "Verifiable consumer requests may require us to confirm your identity before we action the request. CPRA gives us up to 45 days (extendable to 90)." },
    ],
  },
  {
    id: "do-not-track",
    icon: Globe,
    title: "7. Do Not Track Signals (CalOPPA)",
    content: [
      { subtitle: "Our response", text: "Some browsers transmit \"Do Not Track\" (DNT) signals. There is no industry consensus on how DNT should be honoured. We treat DNT as a request to disable analytics and behavioural-advertising cookies; functional and essential cookies continue to operate." },
      { subtitle: "Global Privacy Control", text: "We do honour the Global Privacy Control (GPC) signal as a universal opt-out from sale or sharing of personal information, as required by California, Colorado, Connecticut, and other states." },
    ],
  },
];

export default function PrivacyPage() {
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
        <nav className="mx-auto max-w-3xl rounded-2xl border border-white/8 bg-(--bg-surface) p-6 animate-enter">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">Contents</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {SECTIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm text-(--text-secondary) transition-colors hover:bg-white/5 hover:text-(--text-primary)">
                <s.icon className="h-3.5 w-3.5 text-(--brand-accent)" />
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
                  <section.icon className="h-4.5 w-4.5 text-(--brand-accent)" />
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
          <div className="rounded-2xl border border-white/8 bg-(--bg-surface) p-8 text-center">
            <h2 className="mb-2 text-lg font-semibold text-(--text-primary)">Questions about your privacy?</h2>
            {/* CUSTOMISE: GDPR Art. 37 requires a DPO for public authorities, large-scale systematic monitoring, or large-scale special-category data processing. If you are not required to appoint a DPO, use "privacy team" below. If you are, replace with your appointed DPO's contact details. */}
            <p className="mb-4 text-sm text-(--text-secondary)">
              Contact our privacy team at{" "}
              <a href={`mailto:${SITE_CONFIG.contact.privacy}`} className="text-(--brand-accent-text) underline decoration-current/40 underline-offset-2">{SITE_CONFIG.contact.privacy}</a>
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
