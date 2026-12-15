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

export const metadata: Metadata = { title: "GDPR" };

export default function GdprPage() {
  return (
    <LegalPage
      badge="Legal · GDPR"
      title="GDPR & Data Protection"
      lastUpdated="March 1, 2025"
      effective="March 1, 2025"
      intro={`${SITE_CONFIG.legalEntity.companyName} is committed to compliance with the EU General Data Protection Regulation (GDPR), the UK GDPR, and applicable national data protection laws. This page describes our roles under the GDPR, the legal bases we rely on for processing, your rights as a data subject, and how we handle international data transfers.`}
      sections={[
        {
          heading: "Data controller and processor roles",
          body: (
            <>
              <p><strong className="text-foreground">When {SITE_CONFIG.name} is a data controller.</strong> {SITE_CONFIG.name} acts as a data controller for personal data we collect about our website visitors, prospective customers, and account holders, specifically: contact information, billing data, and account credentials. As controller, we determine the purposes and means of processing this data.</p>
              <p><strong className="text-foreground">When {SITE_CONFIG.name} is a data processor.</strong> When you use the {SITE_CONFIG.name} platform to process security telemetry, log data, or other information that may contain personal data about individuals in your organisation (e.g., employee login records, endpoint activity), {SITE_CONFIG.name} acts as a data processor on your behalf. You, as the customer, are the data controller for this data. We process it solely on your documented instructions.</p>
              <p>A Data Processing Agreement (DPA) is available for execution upon request. Enterprise customers may request a DPA via {SITE_CONFIG.email.legal}. The DPA incorporates the Standard Contractual Clauses (SCCs) approved by the European Commission under Decision 2021/914 for international data transfers.</p>
            </>
          ),
        },
        {
          heading: "Legal bases for processing",
          body: (
            <>
              <p>{SITE_CONFIG.name} relies on the following legal bases under Article 6 GDPR:</p>
              <ul className="space-y-2 mt-2">
                {[
                  { base: "Contract performance (Art. 6(1)(b))", desc: "Processing your account data and security telemetry is necessary to fulfil our contractual obligations to you." },
                  { base: "Legitimate interests (Art. 6(1)(f))", desc: "We process platform usage analytics, security logs of our own infrastructure, and fraud prevention data based on our legitimate interest in operating a secure, reliable service." },
                  { base: "Legal obligation (Art. 6(1)(c))", desc: "We process and retain certain data as required by applicable tax, financial, and regulatory laws." },
                  { base: "Consent (Art. 6(1)(a))", desc: "We rely on consent for non-essential cookies and for marketing communications. Consent is freely given, specific, informed, and withdrawable at any time." },
                ].map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono text-xs text-primary mt-0.5 shrink-0">•</span>
                    <span><strong className="text-foreground">{item.base}:</strong> {item.desc}</span>
                  </li>
                ))}
              </ul>
            </>
          ),
        },
        {
          heading: "Your rights as a data subject",
          body: (
            <>
              <p>Under GDPR, individuals whose personal data we process as a controller have the following rights. To exercise any right, submit a request to {SITE_CONFIG.email.legal} with the subject line &apos;Data Subject Request&apos;. We will respond within 30 days (extendable by 60 days for complex requests, with notice).</p>
              <ul className="space-y-2 mt-2">
                {[
                  { right: "Right of access (Art. 15)", desc: "Obtain confirmation of whether we process your personal data and receive a copy." },
                  { right: "Right to rectification (Art. 16)", desc: "Request correction of inaccurate or incomplete personal data." },
                  { right: "Right to erasure (Art. 17)", desc: "Request deletion of your personal data where it is no longer necessary for the purpose for which it was collected, or where you withdraw consent." },
                  { right: "Right to restriction (Art. 18)", desc: "Request that we restrict processing while a dispute about accuracy or legitimate interests is resolved." },
                  { right: "Right to data portability (Art. 20)", desc: "Receive your personal data in a structured, machine-readable format and have it transferred to another controller where processing is based on consent or contract." },
                  { right: "Right to object (Art. 21)", desc: "Object to processing based on legitimate interests. We will cease processing unless we demonstrate compelling legitimate grounds." },
                  { right: "Rights related to automated decisions (Art. 22)", desc: "Not be subject to decisions based solely on automated processing, including profiling, that produce legal or similarly significant effects." },
                ].map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono text-xs text-primary mt-0.5 shrink-0">•</span>
                    <span><strong className="text-foreground">{item.right}:</strong> {item.desc}</span>
                  </li>
                ))}
              </ul>
            </>
          ),
        },
        {
          heading: "International data transfers",
          body: (
            <>
              <p>{SITE_CONFIG.name} is headquartered in the United States. When we transfer personal data from the EEA, UK, or Switzerland to the US or other third countries, we rely on the following transfer mechanisms:</p>
              <p><strong className="text-foreground">Standard Contractual Clauses (SCCs).</strong> All transfers to our US parent entity and to US-based subprocessors are governed by the EU SCCs (2021/914) or the UK Addendum to those clauses. These clauses are incorporated into our DPA.</p>
              <p><strong className="text-foreground">EU-US Data Privacy Framework.</strong> Where applicable, {SITE_CONFIG.name} and its US subprocessors rely on certification under the EU-US Data Privacy Framework as an additional transfer mechanism.</p>
              <p>Customers requiring data residency within the EEA should contact {SITE_CONFIG.email.sales} to discuss our EU-hosted deployment option, which ensures all customer data remains in EU member-state regions of our cloud infrastructure provider.</p>
            </>
          ),
        },
        {
          heading: "Data retention and deletion",
          body: (
            <>
              <p>We apply retention periods based on the category of data and the legal basis for processing:</p>
              <ul className="space-y-2 mt-2">
                {[
                  "Account and billing data: retained for 7 years from the last invoice to meet statutory accounting obligations.",
                  "Platform usage logs: retained for 12 months from collection, then automatically deleted.",
                  "Security telemetry (customer data, processed as processor): retained per the customer's subscription tier and configuration, up to 7 years on Enterprise plans.",
                  "Support communications: retained for 3 years from the resolution of the support case.",
                  "Marketing consent records: retained for 5 years from the date of consent to demonstrate compliance.",
                ].map((item, i) => (
                  <li key={i} className="flex gap-2">
                    <span className="font-mono text-xs text-primary mt-0.5 shrink-0">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </>
          ),
        },
        {
          heading: "Data Protection Officer",
          body: (
            <>
              <p>{SITE_CONFIG.name} has appointed a Data Protection Officer (DPO) as required under GDPR Article 37. Our DPO oversees our data protection programme, advises on privacy-by-design for new features, and serves as the point of contact for supervisory authorities.</p>
              <p>You can contact our DPO directly at: <strong className="text-foreground">{SITE_CONFIG.email.dpo}</strong>. All data subject requests, privacy concerns, and supervisory authority enquiries should be directed to this address.</p>
            </>
          ),
        },
        {
          heading: "Supervisory authority and complaints",
          body: (
            <p>If you believe we have not handled your personal data in accordance with applicable data protection law, you have the right to lodge a complaint with your local supervisory authority. For EEA residents, this is typically the data protection authority in the EU member state of your habitual residence, place of work, or the place of the alleged infringement. See edpb.europa.eu for the current list. Our lead supervisory authority is determined by the EU member state in which our EU entity ({SITE_CONFIG.legal.euEntity}) is established. UK residents may complain to the Information Commissioner&apos;s Office (ICO). We encourage you to contact us directly first, as we are committed to resolving complaints promptly.</p>
          ),
        },
      ]}
    />
  );
}

