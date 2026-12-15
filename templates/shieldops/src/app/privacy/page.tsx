/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { SITE_CONFIG } from "@/config/site";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

export const metadata: Metadata = { title: "Privacy Policy" };

export default function PrivacyPage() {
  return (
    <LegalPage
      badge="Legal · Privacy"
      title="Privacy Policy"
      lastUpdated="March 1, 2025"
      effective="March 1, 2025"
      intro={`${SITE_CONFIG.legalEntity.companyName} ('${SITE_CONFIG.name}', 'we', 'our', 'us') operates a security operations platform and related services. This Privacy Policy explains how we collect, use, disclose, and protect information about you when you access our website, use our platform, or interact with us. We are committed to handling your data with transparency and in accordance with applicable privacy laws.`}
      sections={[
        {
          heading: "Information we collect",
          body: (
            <>
              <p><strong className="text-foreground">Account information.</strong> When you register, we collect your name, work email address, company name, job title, and a password hash. We do not store passwords in plaintext.</p>
              <p><strong className="text-foreground">Platform usage data.</strong> We collect logs of actions taken within the {SITE_CONFIG.name} platform (alerts viewed, playbooks executed, dashboard interactions) to support your use of the product, for billing purposes, and to improve the service.</p>
              <p><strong className="text-foreground">Security telemetry.</strong> Our EDR and SIEM integrations collect endpoint telemetry, network flow data, and log events from your infrastructure. This data is processed solely for the purpose of providing threat detection and response services to your organisation and is never used for {SITE_CONFIG.name}&apos;s own commercial purposes.</p>
              <p><strong className="text-foreground">Communications.</strong> If you contact us via email or our support portal, we retain those communications to resolve your enquiry and improve our support operations.</p>
              <p><strong className="text-foreground">Cookies and analytics.</strong> Our website uses first-party analytics cookies to understand aggregate usage patterns. We do not use third-party advertising trackers. You can opt out via our cookie preference centre or your browser settings.</p>
            </>
          ),
        },
        {
          heading: "How we use your information",
          body: (
            <>
              <p>We use collected information to: provision and operate the {SITE_CONFIG.name} platform; process and respond to security alerts on your behalf; issue invoices and manage your subscription; send product updates, security advisories, and support communications; comply with legal obligations; and protect the security and integrity of our infrastructure.</p>
              <p>We do not sell your personal data to third parties. We do not use customer security telemetry to train machine learning models that benefit other customers without explicit written consent and appropriate data anonymisation.</p>
            </>
          ),
        },
        {
          heading: "Data sharing and disclosure",
          body: (
            <>
              <p><strong className="text-foreground">Service providers.</strong> We share data with sub-processors who provide infrastructure (cloud hosting, email delivery, payment processing) under binding data processing agreements. A current list of sub-processors is maintained at <a href={SITE_CONFIG.legal.subprocessorsUrl} className="underline underline-offset-2 hover:text-foreground transition-colors">{SITE_CONFIG.legal.subprocessorsUrl}</a> and updated 30 days before any material changes.</p>
              <p><strong className="text-foreground">Legal requirements.</strong> We may disclose information if required by law, court order, or government authority. Where permitted, we will notify the affected customer before disclosure.</p>
              <p><strong className="text-foreground">Business transfers.</strong> In the event of a merger, acquisition, or asset sale, customer data may be transferred. We will notify affected customers via email and provide 30 days to export their data before any transfer.</p>
            </>
          ),
        },
        {
          heading: "Data retention",
          body: (
            <p>Account data is retained for the duration of your subscription and for 90 days following termination to facilitate re-activation or data export. Security telemetry is retained per the retention tier in your subscription (default: 12 months; Enterprise: configurable up to 7 years). You may request deletion of personal data at any time by contacting {SITE_CONFIG.email.legal}; we will process deletion requests within 30 days.</p>
          ),
        },
        {
          heading: "Security of your data",
          body: (
            <p>All data is encrypted in transit using TLS 1.3 and at rest using AES-256. Access to customer data by {SITE_CONFIG.name} personnel is governed by least-privilege controls and requires manager approval for any direct database access. All such access is logged and reviewed monthly. {SITE_CONFIG.name} is designed to support SOC 2 Type II and ISO 27001 framework requirements. Where the deploying organisation has completed an audit, executive summaries can typically be made available to customers under NDA.</p>
          ),
        },
        {
          heading: "Your rights",
          body: (
            <>
              <p>Depending on your jurisdiction, you have the following rights in relation to your personal data. To exercise any of them, contact {SITE_CONFIG.email.legal} with the subject line &apos;Data Subject Request&apos;. We will respond within 30 days (extendable by a further 60 days for complex requests, with notice).</p>
              <ul style={{ paddingLeft: "1.5rem", lineHeight: 2 }}>
                <li><strong className="text-foreground">Right of access (Art 15 GDPR / UK GDPR).</strong> You may request a copy of the personal data we hold about you and information about how we process it.</li>
                <li><strong className="text-foreground">Right to rectification (Art 16).</strong> You may ask us to correct inaccurate personal data or complete incomplete data without undue delay.</li>
                <li><strong className="text-foreground">Right to erasure / &apos;right to be forgotten&apos; (Art 17).</strong> You may request deletion of your personal data where it is no longer necessary for the purpose it was collected, where you have withdrawn consent, or where we have no legitimate grounds that override your interests.</li>
                <li><strong className="text-foreground">Right to restriction of processing (Art 18).</strong> You may ask us to suspend processing of your data, for example, while we verify its accuracy or assess an objection you have raised.</li>
                <li><strong className="text-foreground">Right to data portability (Art 20).</strong> Where processing is based on consent or contract and carried out by automated means, you may request your personal data in a structured, commonly used, machine-readable format (JSON or CSV) and have it transmitted to another controller where technically feasible.</li>
                <li><strong className="text-foreground">Right to object (Art 21).</strong> You may object at any time to processing of your personal data based on legitimate interests or for direct marketing purposes. We will cease processing unless we can demonstrate compelling legitimate grounds that override your interests.</li>
                <li><strong className="text-foreground">Right not to be subject to automated decision-making (Art 22).</strong> You have the right not to be subject to a decision based solely on automated processing, including profiling, that produces legal or similarly significant effects on you, unless you have given explicit consent or it is necessary for a contract.</li>
                <li><strong className="text-foreground">Right to withdraw consent (Art 7(3)).</strong> Where we process your data on the basis of consent, you may withdraw that consent at any time without affecting the lawfulness of processing carried out before withdrawal.</li>
                <li><strong className="text-foreground">Right to lodge a complaint with a supervisory authority.</strong> If you believe we have not handled your data in accordance with applicable law, you have the right to lodge a complaint with your local data protection authority. In the UK: the Information Commissioner&apos;s Office (ico.org.uk). In Ireland: the Data Protection Commission (dataprotection.ie). In your EEA member state: your national supervisory authority listed at edpb.europa.eu.</li>
              </ul>
              <p style={{ marginTop: "1rem" }}>California residents have additional rights under the CCPA / CPRA, including the right to know, the right to opt out of the sale or sharing of personal information, and the right to non-discrimination for exercising privacy rights. See our GDPR Policy and CCPA disclosures for full details.</p>
            </>
          ),
        },
        {
          heading: "Do Not Track / Global Privacy Control",
          body: (
            <>
              <p><strong className="text-foreground">Global Privacy Control (GPC).</strong> We honour the Global Privacy Control signal. If your browser or extension sends a GPC signal when you visit our site, we treat it as an opt-out of the sale or sharing of your personal data, consistent with the California Consumer Privacy Act (CCPA / CPRA) as amended and applicable US state-privacy laws. No further action is required on your part.</p>
              <p><strong className="text-foreground">Do Not Track (DNT).</strong> We also respect Do Not Track browser signals where technically feasible. When a DNT signal is detected, we limit analytics data collection to essential, non-identifying operational metrics.</p>
              <p>Both signals are detected and applied automatically on the client. If you have questions about how these signals affect data processing, contact {SITE_CONFIG.email.legal}.</p>
            </>
          ),
        },
        {
          heading: "Children's privacy",
          body: (
            <p>{SITE_CONFIG.name} is a business-to-business platform intended for use by organisations and their employees. We do not knowingly collect personal data from individuals under the age of 16. If you believe a minor has provided us with personal data, contact {SITE_CONFIG.email.legal} and we will promptly delete it.</p>
          ),
        },
        {
          heading: "Changes to this policy",
          body: (
            <p>We may update this policy periodically. Material changes will be communicated via email to account administrators at least 14 days before the effective date. Continued use of the platform after that date constitutes acceptance of the updated policy. The history of policy changes is available at <a href={SITE_CONFIG.legal.privacyChangelogUrl} className="underline underline-offset-2 hover:text-foreground transition-colors">{SITE_CONFIG.legal.privacyChangelogUrl}</a>.</p>
          ),
        },
      ]}
    />
  );
}

