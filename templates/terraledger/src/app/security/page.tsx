/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */

import type { Metadata } from 'next';
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { LegalPage } from "@/components/legal/legal-page";
import { SITE_CONFIG } from "@/config/site";
import { legalDate } from "@/lib/legal-date";

export const metadata: Metadata = {
  alternates: { canonical: '/security/' },
  title: 'Security',
  description: `How ${SITE_CONFIG.name} protects your emissions data with enterprise-grade security, encryption, and compliance controls.`,
};

// CUSTOMISE: Replace with real data before launch
const TOC = [
  { id: "commitment", label: "Our Commitment" },
  { id: "certifications", label: "Certifications" },
  { id: "infrastructure", label: "Infrastructure Security" },
  { id: "encryption", label: "Data Encryption" },
  { id: "access-control", label: "Access Control" },
  { id: "vulnerability", label: "Vulnerability Management" },
  { id: "incident-response", label: "Incident Response" },
  { id: "employee-security", label: "Employee Security" },
  { id: "business-continuity", label: "Business Continuity" },
  { id: "disclosure", label: "Responsible Disclosure" },
  { id: "contact", label: "Contact" },
];

// CUSTOMISE: This page contains example security documentation.
// Replace all certifications, infrastructure details, and SLA commitments
// with your actual security posture before deploying to production.
export default function SecurityPage() {
  return (
    <>
      <SiteHeader />
      <LegalPage title="Security Practices" lastUpdated={legalDate("src/app/security/page.tsx", "March 1, 2026")} tocItems={TOC}>

        <h2 id="commitment">Our Commitment</h2>
        <p>
          Security is foundational to everything we do. ESG data, including Scope 1, 2, and 3
          emissions records, energy consumption data, and supply chain information, is commercially
          sensitive and in many jurisdictions subject to regulatory disclosure obligations. We treat
          the security of your data with the same rigour as any regulated financial institution.
        </p>
        <p>
          {SITE_CONFIG.name} operates a formal Information Security Management System (ISMS) with
          controls mapped to ISO/IEC 27001. Internal security reviews run quarterly, with mandatory
          security training for all staff on joining and annually thereafter.
        </p>

        <h2 id="certifications">Certifications</h2>
        <ul>
          <li>
            <strong>Continuous control monitoring</strong> - {SITE_CONFIG.name} runs a continuous-monitoring
            programme with controls mapped to the SOC 2 Trust Services Criteria. Enterprise customers
            can request the current report under NDA.
          </li>
          <li>
            <strong>Evidence collection</strong>: Security controls are aligned with ISO/IEC 27001:2022,
            with evidence collected continuously for annual review.
          </li>
          <li>
            <strong>GDPR Compliance</strong>: We operate in accordance with EU GDPR and UK GDPR. See
            our <a href="/gdpr/">GDPR &amp; Data Protection</a> page for full details.
          </li>
        </ul>

        <h2 id="infrastructure">Infrastructure Security</h2>
        <p>
          The application runs on AWS, with production in eu-west-1 (Ireland) and disaster recovery
          in eu-central-1 (Frankfurt).
        </p>
        <ul>
          <li><strong>Primary region:</strong> AWS eu-west-1 (Ireland)</li>
          <li><strong>Disaster recovery region:</strong> AWS eu-central-1 (Frankfurt)</li>
          <li><strong>Data sovereignty:</strong> Customer emissions data is stored and processed within the EU by default.</li>
        </ul>
        <p>
          All production infrastructure is managed as code. Changes go through peer-reviewed pull
          requests and automated CI/CD pipelines, with no direct manual access to production systems.
        </p>
        <p>
          Network access is restricted via security groups and access control lists. All administrative
          access to infrastructure requires MFA with full audit logging.
        </p>

        <h2 id="encryption">Data Encryption</h2>
        <p>
          All customer data is encrypted in transit and at rest.
        </p>
        <ul>
          <li>
            <strong>At rest:</strong> AES-256, with keys managed in AWS KMS.
          </li>
          <li>
            <strong>In transit:</strong> TLS 1.2+ enforced, with HSTS and legacy protocol versions disabled.
          </li>
          <li>
            <strong>Field-level encryption:</strong> Sensitive values such as API keys and access tokens are encrypted at the field level.
          </li>
          <li>
            <strong>Key management:</strong> Keys are rotated annually; access to key material is restricted to a small set of audited operators.
          </li>
        </ul>

        <h2 id="access-control">Access Control</h2>
        <p>
          {SITE_CONFIG.name} enforces a <strong>least-privilege access model</strong> across all internal
          systems and customer-facing features:
        </p>
        <ul>
          <li>
            <strong>Role-Based Access Control (RBAC):</strong> Workspace, project, and organisation-level
            roles scope every user to only the data and actions their role requires.
          </li>
          <li>
            <strong>Single Sign-On (SSO):</strong> SAML 2.0 and OIDC single sign-on is available on Scale
            and Enterprise plans.
          </li>
          <li>
            <strong>Multi-Factor Authentication (MFA):</strong> Required for all staff accounts and
            admin-level customer accounts, available to all users. Supported methods: TOTP authenticator
            apps and FIDO2 hardware security keys.
          </li>
          <li>
            <strong>Internal access:</strong> Staff cannot access customer data without an approved
            support request. All access is logged, time-limited, and reviewed.
          </li>
        </ul>

        <h2 id="vulnerability">Vulnerability Management</h2>
        <p>
          {SITE_CONFIG.name} runs a layered vulnerability-management programme covering testing,
          scanning, and triage.
        </p>
        <ul>
          <li>
            <strong>Penetration testing:</strong> Commissioned annually from an independent firm;
            results available to enterprise customers under NDA.
          </li>
          <li>
            <strong>Dependency scanning:</strong> Automated on every build, with a 7-day patching SLA
            for critical vulnerabilities.
          </li>
          <li>
            <strong>Static analysis:</strong> SAST runs in CI on every pull request.
          </li>
          <li>
            <strong>Coordinated disclosure:</strong> Researchers can report vulnerabilities via the
            responsible-disclosure process below.
          </li>
        </ul>

        <h2 id="incident-response">Incident Response</h2>
        <p>
          {SITE_CONFIG.name} maintains a documented Incident Response Plan, tested twice yearly via
          tabletop exercises.
        </p>
        <ul>
          <li><strong>Critical incidents</strong> (data breach, service outage): 1-hour response, 24-hour resolution target.</li>
          <li><strong>High severity:</strong> 4-hour response, 3-business-day resolution target.</li>
          <li><strong>Customer notification:</strong> Affected customers are notified within 72 hours of confirming a personal data breach, in line with GDPR Article 33.</li>
        </ul>
        <p>
          In the event of a breach, we will provide affected customers with: a description of the
          nature of the incident, the categories and approximate number of records affected, the
          likely consequences, and the measures taken or proposed to address the incident.
        </p>

        <h2 id="employee-security">Employee Security</h2>
        <ul>
          <li><strong>Background checks:</strong> Identity and employment-history verification before joining; criminal-record checks where legally permitted.</li>
          <li><strong>Security training:</strong> Mandatory on joining and annually: phishing, data handling, incident reporting, social engineering.</li>
          <li><strong>Access de-provisioning:</strong> Account and system access revoked within 24 hours of termination.</li>
          <li><strong>NDAs:</strong> All staff and contractors sign confidentiality agreements covering customer data.</li>
          <li><strong>Device management:</strong> Company devices are MDM-enrolled with full-disk encryption, remote wipe, and enforced screen-lock policies.</li>
        </ul>

        <h2 id="business-continuity">Business Continuity</h2>
        <p>
          {SITE_CONFIG.name} maintains a Business Continuity Plan (BCP) and Disaster Recovery Plan (DRP)
          designed to ensure service availability even in the event of a major infrastructure failure:
        </p>
        <ul>
          <li><strong>Daily backups:</strong> Encrypted daily backups with 30-day point-in-time recovery.</li>
          <li><strong>Recovery Time Objective (RTO):</strong> 4 hours.</li>
          <li><strong>Recovery Point Objective (RPO):</strong> 1 hour.</li>
          <li><strong>DR testing:</strong> Tested twice yearly.</li>
          <li><strong>Status page:</strong> Live service status is published at status.{SITE_CONFIG.domain}.</li>
        </ul>

        <h2 id="disclosure">Responsible Disclosure</h2>
        <p>
          {SITE_CONFIG.name} welcomes reports from security researchers who discover vulnerabilities in our
          platform. We commit to:
        </p>
        <ul>
          <li>Acknowledge receipt of your report within 2 business days</li>
          <li>Provide an initial assessment within 5 business days</li>
          <li>Work with you to understand and remediate the issue before public disclosure</li>
          <li>
            We will not pursue legal action against researchers who act in good faith and within the
            scope of this policy, provided they do not access, modify, or delete customer data.
          </li>
        </ul>
        <p>
          To report a vulnerability, email{" "}
          <a href={`mailto:${SITE_CONFIG.email.security}`}>{SITE_CONFIG.email.security}</a>.
        </p>
        <p>
          <strong>Out of scope:</strong> Social engineering attacks targeting {SITE_CONFIG.name} staff,
          physical security, denial-of-service attacks, and issues in third-party services that
          {SITE_CONFIG.name} has no control over.
        </p>

        <h2 id="contact">Contact</h2>
        <p>
          For security-related enquiries, incident reports, or to request our security questionnaire, contact
          our security team at{" "}
          <a href={`mailto:${SITE_CONFIG.email.security}`}>{SITE_CONFIG.email.security}</a>.
        </p>
        <p>
          {SITE_CONFIG.legalEntity.companyName} - {SITE_CONFIG.legalEntity.placeOfRegistration}.
        </p>

      </LegalPage>
      <SiteFooter />
    </>
  );
}
