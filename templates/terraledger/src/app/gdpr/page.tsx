/* DEMO_CONTENT — This file contains fictional placeholder legal content.
   Replace all claims, sub-processors, data residency statements, and third-party
   references with your actual privacy policy before production use. */

import type { Metadata } from 'next';
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { LegalPage } from "@/components/legal/legal-page";
import { SITE_CONFIG } from "@/config/site";
import { legalDate } from "@/lib/legal-date";

export const metadata: Metadata = {
  alternates: { canonical: '/gdpr/' },
  title: 'GDPR Compliance',
  description: `${SITE_CONFIG.name} GDPR compliance information, data subject rights, and how we process your personal data in accordance with EU regulations.`,
};

const TOC = [
  { id: "our-role", label: "Our Role" },
  { id: "legal-basis", label: "Legal Basis for Processing" },
  { id: "your-rights", label: "Your Rights Under GDPR" },
  { id: "exercise-rights", label: "How to Exercise Your Rights" },
  { id: "data-transfers", label: "Data Transfers Outside the EU" },
  { id: "sub-processors", label: "Sub-processors" },
  { id: "dpo", label: "Data Protection Officer" },
  { id: "retention", label: "Retention Periods" },
  { id: "complaints", label: "Complaints" },
  { id: "csrd", label: "CSRD & Data Obligations" },
];

export default function GdprPage() {
  return (
    <>
      <SiteHeader />
      <LegalPage title="GDPR & Data Protection" lastUpdated={legalDate("src/app/gdpr/page.tsx", "March 1, 2026")} tocItems={TOC}>

        <h2 id="our-role">Our Role</h2>
        <p>
          Under the General Data Protection Regulation (EU) 2016/679 (&quot;GDPR&quot;), {SITE_CONFIG.name} acts in
          two distinct capacities depending on the type of data being processed:
        </p>
        <ul>
          <li>
            <strong>Data Processor</strong>: for emissions data, operational records, and other
            business data that you (the customer) upload or connect to the {SITE_CONFIG.name} platform.
            You remain the Data Controller for this data.
          </li>
          <li>
            <strong>Data Controller</strong>: for personal data we collect directly about your
            employees and account users (names, email addresses, usage logs, billing records).
          </li>
        </ul>
        <p>
          Where {SITE_CONFIG.name} acts as a processor, we process data only on your documented instructions
          and will not process it for any other purpose without your explicit consent.
        </p>

        <h2 id="legal-basis">Legal Basis for Processing</h2>
        <p>We rely on the following legal bases to process personal data:</p>
        <ul>
          <li>
            <strong>Contract performance (Art. 6(1)(b)):</strong> Processing necessary to provide
            the {SITE_CONFIG.name} service under your subscription agreement.
          </li>
          <li>
            <strong>Legitimate interests (Art. 6(1)(f)):</strong> Security monitoring, fraud
            prevention, product analytics, and improving service quality, balanced against your
            fundamental rights.
          </li>
          <li>
            <strong>Legal obligation (Art. 6(1)(c)):</strong> Retaining financial records and
            responding to lawful requests from authorities.
          </li>
          <li>
            <strong>Consent (Art. 6(1)(a)):</strong> Optional analytics cookies and marketing
            communications. You may withdraw consent at any time.
          </li>
        </ul>

        <h2 id="your-rights">Your Rights Under GDPR</h2>
        <p>As a data subject, you have the following rights under GDPR:</p>
        <ul>
          <li><strong>Right of access (Art. 15):</strong> Obtain a copy of personal data we hold about you and information about how it is processed.</li>
          <li><strong>Right to rectification (Art. 16):</strong> Have inaccurate or incomplete personal data corrected.</li>
          <li><strong>Right to erasure (Art. 17):</strong> Request deletion of your personal data where there is no overriding legal ground for its retention.</li>
          <li><strong>Right to restriction (Art. 18):</strong> Request that we restrict processing of your data in certain circumstances.</li>
          <li><strong>Right to data portability (Art. 20):</strong> Receive your data in a structured, machine-readable format and transfer it to another controller.</li>
          <li><strong>Right to object (Art. 21):</strong> Object to processing based on legitimate interests or for direct marketing purposes.</li>
          <li><strong>Rights related to automated decision-making (Art. 22):</strong> Not be subject to solely automated decisions that produce significant legal effects.</li>
        </ul>

        <h2 id="exercise-rights">How to Exercise Your Rights</h2>
        <p>
          To exercise any of the rights listed above, please contact our Data Protection Officer by
          email at <a href={`mailto:${SITE_CONFIG.email.dpo}`}>{SITE_CONFIG.email.dpo}</a>.
        </p>
        <p>
          We will acknowledge your request within <strong>5 business days</strong> and provide a
          substantive response within <strong>30 days</strong>. In complex cases, we may extend this
          period by a further 60 days, in which case we will notify you of the extension and the reason.
        </p>
        <p>
          We may ask you to verify your identity before fulfilling a request. This is to protect your
          data from unauthorised disclosure.
        </p>

        <h2 id="data-transfers">Data Transfers Outside the EU</h2>
        <p>
          {SITE_CONFIG.name} processes and stores customer emissions data <strong>within the EU by default</strong>.
          No data is transferred outside the EEA without an appropriate safeguard in place.
        </p>
        {/* CUSTOMISE: Describe your cloud provider region and list the specific US-based sub-processors
            you use, together with the transfer mechanism for each (DPF certification, SCCs, etc.). */}
        <p>
          For transfers involving US-based sub-processors, we rely on:
        </p>
        <ul>
          <li>
            The <strong>EU-US Data Privacy Framework</strong> where the recipient is certified
          </li>
          <li>
            <strong>Standard Contractual Clauses (SCCs)</strong> (Commission Implementing Decision
            2021/914) supplemented by a Transfer Impact Assessment where required
          </li>
        </ul>

        <h2 id="sub-processors">Sub-processors</h2>
        <p>
          {SITE_CONFIG.name} uses the following sub-processors, each bound by a Data Processing Agreement
          and appropriate transfer mechanisms:
        </p>
        {/* CUSTOMISE: Replace each item below with your actual sub-processors.
            Required for each entry: provider name, purpose, data scope, region, transfer mechanism.
            Example structure shown — do not ship these placeholders. */}
        <ul>
          <li>
            <strong>Cloud hosting provider</strong>: Cloud hosting and storage.
          </li>
          <li>
            <strong>Payment provider</strong>: Payment processing and subscription billing. Data limited
            to billing and financial records only.
          </li>
          <li>
            <strong>Support tool</strong>: Customer support and in-app messaging. Limited to
            support conversations and account metadata.
          </li>
        </ul>
        <p>
          We maintain a full and up-to-date sub-processor list at{" "}
          <a href={SITE_CONFIG.legal.subprocessorsUrl}>{SITE_CONFIG.legal.subprocessorsUrl}</a>.
          We will notify you at least 30 days before adding a new sub-processor that processes personal
          data under your account.
        </p>

        <h2 id="dpo">Data Protection Officer</h2>
        <p>
          {SITE_CONFIG.name} has appointed a Data Protection Officer (DPO) who can be contacted at:
        </p>
        <ul>
          <li><strong>Email:</strong> <a href={`mailto:${SITE_CONFIG.email.dpo}`}>{SITE_CONFIG.email.dpo}</a></li>
          <li><strong>EU Representative:</strong> {SITE_CONFIG.legal.euEntity}</li>
        </ul>
        <p>
          Our EU entity ({SITE_CONFIG.legal.euEntity}) is the data controller for processing activities
          related to EU/EEA customers and serves as the primary point of contact for EU supervisory
          authorities.
        </p>

        <h2 id="retention">Retention Periods</h2>
        <ul>
          <li><strong>Emissions data:</strong> Retained for the duration of your active contract, plus 2 years after termination to support audit and compliance obligations.</li>
          <li><strong>Account and user data:</strong> Retained for the duration of the subscription, plus 7 years for financial records as required by applicable accounting law.</li>
          <li><strong>Support communications:</strong> Retained for 3 years from the date of the interaction.</li>
          <li><strong>Security and access logs:</strong> Retained for 12 months, then automatically deleted.</li>
        </ul>
        <p>
          When a retention period expires, data is permanently and securely deleted from all production
          systems and backups within 30 days. We do not archive data beyond these periods.
        </p>

        <h2 id="complaints">Complaints</h2>
        <p>
          If you believe {SITE_CONFIG.name} has not handled your personal data in accordance with GDPR, you
          have the right to lodge a complaint with your local supervisory authority. This includes:
        </p>
        <ul>
          <li><strong>UK:</strong> Information Commissioner&apos;s Office (ICO): <a href="https://ico.org.uk">ico.org.uk</a></li>
          <li><strong>France:</strong> Commission Nationale de l&apos;Informatique et des Libertés (CNIL), <a href="https://cnil.fr">cnil.fr</a></li>
          <li><strong>Ireland:</strong> Data Protection Commission (DPC): <a href="https://dataprotection.ie">dataprotection.ie</a></li>
          <li><strong>Germany:</strong> Your relevant Landesbeauftragter für Datenschutz</li>
        </ul>
        <p>
          We encourage you to contact us first at{" "}
          <a href={`mailto:${SITE_CONFIG.email.dpo}`}>{SITE_CONFIG.email.dpo}</a> so we can resolve
          your concern directly.
        </p>

        <h2 id="csrd">CSRD &amp; Data Obligations</h2>
        <p>
          The EU Corporate Sustainability Reporting Directive (CSRD) requires many organisations to
          report on their environmental, social, and governance (ESG) performance, including detailed
          Scope 1, 2, and 3 GHG emissions. {SITE_CONFIG.name} is designed to help you meet these obligations.
        </p>
        <p>
          Where {SITE_CONFIG.name} processes personal data as part of your CSRD reporting workflow
          (e.g., employee commute surveys, travel data linked to individuals), you remain the data
          controller for that processing. {SITE_CONFIG.name} acts as your processor and provides the
          technical and organisational measures required by Art. 28 GDPR.
        </p>
        <p>
          For enterprise customers requiring a signed Data Processing Agreement (DPA) to satisfy
          their own compliance obligations, please contact{" "}
          <a href={`mailto:${SITE_CONFIG.email.legal}`}>{SITE_CONFIG.email.legal}</a>. A standard DPA
          is available for download from your account settings.
        </p>

      </LegalPage>
      <SiteFooter />
    </>
  );
}
