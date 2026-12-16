/* DEMO_CONTENT
 * Sample Terms of Service for demonstration only. Replace every clause,
 * vendor reference, and jurisdiction before publishing. Legal copy must
 * be reviewed by qualified counsel in your jurisdiction.
 * See DEMO_CONTENT.md for the full rebrand checklist.
 */
import type { Metadata } from 'next';
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { LegalPage } from "@/components/legal/legal-page";
import { SITE_CONFIG } from "@/config/site";
import { legalDate } from "@/lib/legal-date";

export const metadata: Metadata = {
  alternates: { canonical: '/terms/' },
  title: 'Terms of Service',
  description: `${SITE_CONFIG.name} terms of service. Review the terms governing your use of our carbon accounting and ESG reporting platform.`,
};
const TOC = [
  { id: "acceptance", label: "Acceptance of Terms" },
  { id: "description", label: "Description of Service" },
  { id: "account-registration", label: "Account Registration & Security" },
  { id: "acceptable-use", label: "Acceptable Use Policy" },
  { id: "subscription-payment", label: "Subscription & Payment" },
  { id: "data-ownership", label: "Data Ownership" },
  { id: "intellectual-property", label: "Intellectual Property" },
  { id: "limitation-of-liability", label: "Limitation of Liability" },
  { id: "indemnification", label: "Indemnification" },
  { id: "governing-law", label: "Governing Law" },
  { id: "changes", label: "Changes to Terms" },
  { id: "contact", label: "Contact" },
];

export default function TermsPage() {
  return (
    <>
      <SiteHeader />
      <LegalPage title="Terms of Service" lastUpdated={legalDate("src/app/terms/page.tsx", "March 1, 2026")} tocItems={TOC}>

        <h2 id="acceptance">Acceptance of Terms</h2>
        <p>
          By accessing or using the {SITE_CONFIG.name} platform (&quot;Service&quot;), you agree to be bound by
          these Terms of Service (&quot;Terms&quot;). If you are entering into these Terms on behalf of a
          company or other legal entity, you represent that you have the authority to bind that entity.
        </p>
        <p>
          If you do not agree to these Terms, you may not access or use the Service. Your continued use
          of the Service after any modification to these Terms constitutes your acceptance of the
          revised Terms.
        </p>

        <h2 id="description">Description of Service</h2>
        <p>
          {SITE_CONFIG.name} is a carbon accounting software-as-a-service (&quot;SaaS&quot;) platform that
          enables organisations to measure, track, and report their greenhouse gas (GHG) emissions in
          accordance with the <strong>GHG Protocol Corporate Standard</strong>. The Service includes:
        </p>
        <ul>
          <li>Automated collection and categorisation of Scope 1, 2, and 3 emissions data</li>
          <li>Integration with third-party data sources (ERP systems, utility providers, travel platforms)</li>
          <li>CSRD-ready and CDP-aligned reporting templates</li>
          <li>Board-level dashboards and audit-trail documentation</li>
          <li>API access for enterprise customers (subject to plan tier)</li>
        </ul>
        <p>
          {SITE_CONFIG.name} does not provide legal, financial, or regulatory compliance advice. Customers are
          responsible for ensuring their own compliance with applicable ESG reporting requirements.
        </p>

        <h2 id="account-registration">Account Registration &amp; Security</h2>
        <p>
          You must provide accurate, complete, and current registration information. You are responsible
          for maintaining the confidentiality of your account credentials and for all activities that
          occur under your account.
        </p>
        <p>
          You must notify us immediately at{" "}
          <a href={`mailto:${SITE_CONFIG.email.security}`}>{SITE_CONFIG.email.security}</a> if you
          suspect any unauthorised access to your account. {SITE_CONFIG.name} will not be liable for any loss
          arising from unauthorised use of your account where you have failed to maintain adequate
          credential security.
        </p>

        <h2 id="acceptable-use">Acceptable Use Policy</h2>
        <p>You agree not to use the Service to:</p>
        <ul>
          <li>Reverse engineer, decompile, or disassemble any part of the platform</li>
          <li>Share login credentials with individuals outside your licensed user count</li>
          <li>Scrape, crawl, or extract data from the platform in bulk without prior written consent</li>
          <li>Upload malicious code, viruses, or any content that disrupts the platform</li>
          <li>Use the Service for any unlawful purpose or in violation of any applicable regulation</li>
          <li>Attempt to gain unauthorised access to any {SITE_CONFIG.name} systems or other customers&apos; data</li>
          <li>Resell or sublicense the Service without a written reseller agreement</li>
        </ul>
        <p>
          {SITE_CONFIG.name} reserves the right to suspend or terminate accounts that violate this policy,
          with or without prior notice, depending on the severity of the violation.
        </p>

        <h2 id="subscription-payment">Subscription &amp; Payment</h2>
        <p>
          {SITE_CONFIG.name} offers monthly and annual subscription plans. Annual plans are billed upfront and
          offer a discount compared to monthly billing. All prices are exclusive of VAT and applicable taxes.
        </p>
        <p>
          Subscriptions <strong>auto-renew</strong> at the end of each billing period. To cancel
          auto-renewal, you must provide at least <strong>30 days&apos; written notice</strong> before the
          renewal date via your account settings or by emailing{" "}
          <a href={`mailto:${SITE_CONFIG.email.support}`}>{SITE_CONFIG.email.support}</a>.
        </p>
        <p>
          Refunds are not provided for partial billing periods. If {SITE_CONFIG.name} increases subscription
          prices, we will provide at least 60 days&apos; notice and the new pricing will apply at your next
          renewal date.
        </p>

        <h2 id="data-ownership">Data Ownership</h2>
        <p>
          <strong>You own your emissions data.</strong> {SITE_CONFIG.name} does not claim any ownership rights
          over the data you upload, connect, or generate within the platform. You grant {SITE_CONFIG.name} a
          limited, non-exclusive licence to process your data solely for the purpose of delivering
          the Service.
        </p>
        <p>
          {SITE_CONFIG.name} owns the platform, software, algorithms, emission factor databases, and all
          intellectual property associated with the Service. Your use of the Service does not grant you
          any rights to the platform itself beyond the licence described in these Terms.
        </p>

        <h2 id="intellectual-property">Intellectual Property</h2>
        <p>
          The {SITE_CONFIG.name} name, logo, product design, documentation, and all associated intellectual
          property are owned by {SITE_CONFIG.legalEntity.companyName} and protected by copyright, trademark,
          and other applicable laws.
        </p>
        <p>
          You retain all intellectual property rights in the data and content you submit to the Service.
          By submitting data, you represent that you have the necessary rights to do so and that your
          submission does not infringe any third-party rights.
        </p>

        <h2 id="limitation-of-liability">Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by applicable law, {SITE_CONFIG.name} and its affiliates, officers,
          employees, and licensors shall not be liable for any indirect, incidental, special, consequential,
          or punitive damages (including loss of profits, data, goodwill, or business interruption) arising from your use of the Service.
        </p>
        <p>
          {SITE_CONFIG.name}&apos;s total aggregate liability arising out of or in connection with these Terms shall
          not exceed the greater of (a) the fees paid by you in the 12 months preceding the claim, or
          (b) USD 100. Some jurisdictions do not allow limitation of liability for certain damages, so
          these limitations may not apply to you.
        </p>

        <h2 id="indemnification">Indemnification</h2>
        <p>
          You agree to indemnify, defend, and hold harmless {SITE_CONFIG.legalEntity.companyName} and its
          officers, directors, employees, and agents from any claims, liabilities, damages, losses, and
          expenses (including reasonable legal fees) arising from: (a) your use of the Service in
          violation of these Terms; (b) your violation of any applicable law or regulation; or
          (c) infringement of any third-party rights by content you submit to the Service.
        </p>

        <h2 id="governing-law">Governing Law</h2>
        <p>
          These Terms shall be governed by and construed in accordance with the laws of{" "}
          {SITE_CONFIG.legalEntity.jurisdiction}, without regard to conflict of law principles.
          Any disputes arising under these Terms shall be subject to the exclusive jurisdiction
          of the courts located in {SITE_CONFIG.legalEntity.jurisdiction}.
        </p>
        <p>
          For EU/EEA customers, nothing in these Terms limits your rights under applicable EU consumer
          protection or data protection law.
        </p>

        <h2 id="changes">Changes to Terms</h2>
        <p>
          {SITE_CONFIG.name} reserves the right to modify these Terms at any time. For <strong>material changes</strong>,
          we will provide at least <strong>30 days&apos; advance notice</strong> via email and an in-app
          notification. Your continued use of the Service after the effective date of the revised Terms
          constitutes acceptance.
        </p>
        <p>
          If you do not agree to the revised Terms, you may cancel your subscription before the effective
          date and receive a pro-rata refund for any prepaid period.
        </p>

        <h2 id="contact">Contact</h2>
        <p>
          For questions about these Terms, contact our legal team at{" "}
          <a href={`mailto:${SITE_CONFIG.email.legal}`}>{SITE_CONFIG.email.legal}</a>.
        </p>
        <p>
          {SITE_CONFIG.legalEntity.companyName} - {SITE_CONFIG.legalEntity.placeOfRegistration}.
        </p>

      </LegalPage>
      <SiteFooter />
    </>
  );
}
