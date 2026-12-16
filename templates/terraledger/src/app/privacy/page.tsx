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
  alternates: { canonical: '/privacy/' },
  title: 'Privacy Policy',
  description: `${SITE_CONFIG.name} privacy policy. Learn how we collect, use, and protect your data in accordance with GDPR and global privacy regulations.`,
};
const TOC = [
  { id: "introduction", label: "Introduction" },
  { id: "information-we-collect", label: "Information We Collect" },
  { id: "how-we-use", label: "How We Use Your Information" },
  { id: "data-sharing", label: "Data Sharing" },
  { id: "data-retention", label: "Data Retention" },
  { id: "your-rights", label: "Your Rights (GDPR)" },
  { id: "california-rights", label: "California Rights (CCPA/CPRA)" },
  { id: "gpc-dnt", label: "GPC & Do Not Track" },
  { id: "international-transfers", label: "International Transfers" },
  { id: "security", label: "Security" },
  { id: "cookies", label: "Cookies" },
  { id: "contact", label: "Contact" },
];

export default function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <LegalPage title="Privacy Policy" lastUpdated={legalDate("src/app/privacy/page.tsx", "March 1, 2026")} tocItems={TOC}>

        <h2 id="introduction">Introduction</h2>
        <p>
          {SITE_CONFIG.legalEntity.companyName} (&quot;{SITE_CONFIG.name}&quot;, &quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) operates{" "}
          {SITE_CONFIG.domain} and the {SITE_CONFIG.name} carbon accounting platform. This Privacy Policy explains
          how we collect, use, disclose, and protect information about you when you use our services.
        </p>
        <p>
          By accessing or using {SITE_CONFIG.name}, you agree to the collection and use of information as described
          in this policy. We are committed to protecting your personal data in compliance with the General
          Data Protection Regulation (GDPR), the UK GDPR, the California Consumer Privacy Act (CCPA), and
          other applicable data protection laws.
        </p>

        <h2 id="information-we-collect">Information We Collect</h2>
        <h3>Account Data</h3>
        <p>
          When you register for {SITE_CONFIG.name}, we collect your name, business email address, company name,
          job title, and password (stored as a bcrypt hash). For enterprise accounts, we may also collect
          VAT or tax identification numbers.
        </p>
        <h3>Usage Data</h3>
        <p>
          We automatically collect information about how you interact with our platform, including pages
          visited, features used, session duration, IP address, browser type, operating system, and
          referring URLs. This data is used to improve the service and diagnose technical issues.
        </p>
        <h3>Emissions Data You Input</h3>
        <p>
          {SITE_CONFIG.name} processes the emissions data you upload or connect via integrations, including energy
          consumption records, travel data, supplier invoices, and other Scope 1, 2, and 3 activity data.
          <strong> This data belongs to you.</strong> We act as a data processor for this information.
        </p>
        <h3>Billing Data</h3>
        {/* CUSTOMISE: Replace "your payment processor" with the name of the payment provider you use. */}
        <p>
          Payment card information is processed directly by your payment processor and is never stored on {SITE_CONFIG.name} servers. We retain billing addresses, invoice history, and
          subscription status for accounting and legal compliance purposes.
        </p>

        <h2 id="how-we-use">How We Use Your Information</h2>
        <ul>
          <li><strong>Service delivery:</strong> Providing, operating, and maintaining your {SITE_CONFIG.name} account and generating emissions reports.</li>
          <li><strong>Analytics:</strong> Understanding how our platform is used to prioritise product improvements.</li>
          <li><strong>Compliance:</strong> Meeting our legal obligations, including financial record-keeping and responding to lawful requests.</li>
          <li><strong>Communications:</strong> Sending account notifications, product updates, and (with your consent) marketing emails. You can opt out at any time.</li>
          <li><strong>Security:</strong> Detecting and preventing fraud, abuse, and security incidents.</li>
        </ul>

        <h2 id="data-sharing">Data Sharing</h2>
        <p>
          We do <strong>not</strong> sell, rent, or trade your personal data to third parties. We share data
          only with the following categories of sub-processors, each bound by data processing agreements:
        </p>
        <ul>
          <li><strong>Cloud hosting provider</strong>: cloud hosting and storage (EU regions).</li>
          <li><strong>Payment provider</strong>: payment processing and subscription billing.</li>
          <li><strong>Support tool</strong>: customer support and in-app messaging.</li>
          <li><strong>Analytics provider</strong>: privacy-first, cookieless product analytics.</li>
        </ul>
        <p>
          We may also disclose data if required by law, court order, or government authority, or to protect
          the rights, property, or safety of {SITE_CONFIG.name}, our customers, or others.
        </p>

        <h2 id="data-retention">Data Retention</h2>
        <p>
          <strong>Account data</strong> is retained for the duration of your subscription plus 7 years
          for financial audit and regulatory compliance purposes.
        </p>
        <p>
          <strong>Emissions data</strong> is retained for the duration of your contract plus 2 years,
          unless you request earlier deletion or a longer retention period for regulatory purposes.
        </p>
        <p>
          When you delete data within the platform or close your account, data is marked for deletion and
          permanently purged from all systems within <strong>30 days</strong>, except where retention is
          required by law.
        </p>

        <h2 id="your-rights">Your Rights</h2>
        <p>
          Under the General Data Protection Regulation (GDPR) and UK GDPR, you have the following rights
          regarding your personal data:
        </p>
        <ul>
          <li>
            <strong>Art. 15: Right of access:</strong> Request a copy of the personal data we hold
            about you and information about how we process it.
          </li>
          <li>
            <strong>Art. 16: Right to rectification:</strong> Ask us to correct inaccurate or incomplete
            personal data without undue delay.
          </li>
          <li>
            <strong>Art. 17: Right to erasure (&quot;right to be forgotten&quot;):</strong> Request
            deletion of your personal data where it is no longer necessary for the purposes for which it
            was collected, or where you withdraw consent and there is no other legal basis for processing.
          </li>
          <li>
            <strong>Art. 18: Right to restriction of processing:</strong> Ask us to restrict processing
            of your data in certain circumstances (e.g. while accuracy is contested, or where processing
            is unlawful but you oppose erasure).
          </li>
          <li>
            <strong>Art. 20: Right to data portability:</strong> Receive your personal data in a
            structured, commonly used, machine-readable format and transmit it to another controller
            where technically feasible.
          </li>
          <li>
            <strong>Art. 21: Right to object:</strong> Object to processing based on legitimate
            interests or for direct marketing purposes at any time.
          </li>
          <li>
            <strong>Art. 21(2): Right to object to direct marketing:</strong> Object to processing
            of your personal data for direct marketing at any time; processing shall cease immediately
            upon objection.
          </li>
          <li>
            <strong>Art. 22: Right not to be subject to solely automated decision-making:</strong> Not
            be subject to a decision based solely on automated processing, including profiling, that
            produces legal or similarly significant effects concerning you, except where the decision is
            necessary for a contract, authorised by law, or based on your explicit consent.
          </li>
          <li>
            <strong>Art. 7(3): Right to withdraw consent:</strong> Withdraw consent at any time where
            processing is based on consent, without affecting the lawfulness of processing prior to
            withdrawal.
          </li>
          <li>
            <strong>Art. 77: Right to lodge a complaint:</strong> Lodge a complaint with your national
            supervisory authority (UK: the Information Commissioner&apos;s Office at ico.org.uk; EU: your
            local data protection authority).
          </li>
        </ul>
        <p>
          To exercise your GDPR rights, email us at{" "}
          <a href={`mailto:${SITE_CONFIG.email.legal}`}>{SITE_CONFIG.email.legal}</a>. We will respond
          within 30 days (or as required by applicable law).
        </p>

        <h2 id="california-rights">California Privacy Rights (CCPA / CPRA)</h2>
        <p>
          If you are a California resident, you have the following rights under the California Consumer
          Privacy Act (CCPA) and the California Privacy Rights Act (CPRA):
        </p>
        <ul>
          <li>
            <strong>Right to Know:</strong> Request disclosure of the categories and specific pieces of
            personal information collected about you, the purposes for collection, the categories of
            sources, and the categories of third parties with whom we share your information.
          </li>
          <li>
            <strong>Right to Delete:</strong> Request deletion of personal information we have collected
            from you, subject to certain exceptions.
          </li>
          <li>
            <strong>Right to Correct:</strong> Request correction of inaccurate personal information
            we hold about you.
          </li>
          <li>
            <strong>Right to Opt-Out of Sale or Sharing:</strong> Opt out of the sale or sharing of
            your personal information for cross-context behavioural advertising. See our{" "}
            <a href="/do-not-sell/">Do Not Sell or Share My Personal Information</a> page.
          </li>
          <li>
            <strong>Right to Limit Use of Sensitive Personal Information:</strong> Limit our use and
            disclosure of sensitive personal information to that which is necessary to perform the
            services you request. See our{" "}
            <a href="/do-not-sell/#sensitive">Limit Use of Sensitive Personal Information</a> page.
          </li>
          <li>
            <strong>Right to Opt-Out of Automated Decision-Making and Profiling:</strong> Opt out of
            automated decision-making, including profiling, that produces significant legal or similarly
            significant effects concerning you. This right applies to profiling for decisions related to
            employment, credit, education, housing, insurance, and access to basic necessities.
          </li>
          <li>
            <strong>Right to Non-Discrimination:</strong> Not be discriminated against for exercising
            your privacy rights. We will not deny you goods or services, charge you different prices,
            or provide a different level of service because you exercised your rights.
          </li>
        </ul>
        <p>
          To exercise your California privacy rights, email us at{" "}
          <a href={`mailto:${SITE_CONFIG.email.legal}`}>{SITE_CONFIG.email.legal}</a> or use the link
          above. We will respond within 45 days as required by CCPA/CPRA.
        </p>

        <h2 id="gpc-dnt">Global Privacy Control &amp; Do Not Track</h2>
        <p>
          <strong>Global Privacy Control (GPC):</strong> We honour the GPC browser signal
          (<code>Sec-GPC: 1</code>). If your browser sends a GPC signal, we treat it as a valid
          opt-out from the sale or sharing of your personal information for cross-context behavioural
          advertising, as required by California, Colorado, Connecticut, and other applicable US state
          privacy laws. Non-essential cookies are automatically rejected for visitors with GPC enabled
          and the banner will not display.
        </p>
        <p>
          <strong>Do Not Track (DNT):</strong> Your browser may send a Do Not Track signal. Due to
          the lack of an agreed industry-wide standard for interpreting the DNT header, we do not
          currently respond to DNT signals. We recommend using GPC (supported by Firefox, Brave, and
          other browsers) as a more legally effective opt-out mechanism.
        </p>

        <h2 id="international-transfers">International Transfers</h2>
        <p>
          {/* CUSTOMISE: Specify your cloud provider region(s) and disaster-recovery region. */}
          {SITE_CONFIG.legalEntity.companyName} ({SITE_CONFIG.legalEntity.placeOfRegistration})
          processes your data in the European Union. When data is transferred outside the European Economic Area (EEA), we rely on:
        </p>
        <ul>
          <li>The <strong>EU-US Data Privacy Framework</strong> for transfers to certified US entities</li>
          <li><strong>Standard Contractual Clauses (SCCs)</strong> approved by the European Commission</li>
        </ul>

        <h2 id="security">Security</h2>
        <p>
          {SITE_CONFIG.name} operates a continuous security-monitoring programme with controls
          mapped to the SOC 2 and ISO 27001 frameworks.
          Security controls include role-based access, multi-factor authentication for administrative
          access, and encrypted transport + at-rest storage.
          See our <a href="/security/">Security Practices</a> page for full details.
        </p>

        <h2 id="cookies">Cookies</h2>
        <p>
          We use <strong>essential cookies only</strong> by default. These are required for authentication
          and session management and cannot be disabled without breaking core functionality.
        </p>
        <p>
          With your consent, we also set optional analytics cookies (Plausible Analytics)
          to understand product usage. You can manage your cookie preferences at any
          time from your account settings or by clicking the cookie preferences link in the site footer.
        </p>

        <h2 id="contact">Contact</h2>
        <p>
          For privacy-related enquiries, contact our legal team at{" "}
          <a href={`mailto:${SITE_CONFIG.email.legal}`}>{SITE_CONFIG.email.legal}</a>.
        </p>
        <p>
          For GDPR-specific requests, contact our Data Protection Officer at{" "}
          <a href={`mailto:${SITE_CONFIG.email.dpo}`}>{SITE_CONFIG.email.dpo}</a> or see our full{" "}
          <a href="/gdpr/">GDPR &amp; Data Protection</a> page.
        </p>
        <p>
          {SITE_CONFIG.legalEntity.companyName} - {SITE_CONFIG.legalEntity.placeOfRegistration}.
        </p>

      </LegalPage>
      <SiteFooter />
    </>
  );
}
