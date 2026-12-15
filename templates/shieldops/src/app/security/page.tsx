/* DEMO_CONTENT — plausible security disclosures for a fictional security
 * platform. Every framework, audit cadence, region, and SLA below is
 * illustrative. Before publishing, replace each line with your actual
 * audited posture. Unqualified certification claims and breach-notification
 * SLAs you cannot meet create real legal liability — review with counsel. */
import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = { title: "Security" };

export default function SecurityPage() {
  return (
    <LegalPage
      badge="Legal · Security"
      title="Security Practices"
      lastUpdated="March 1, 2025"
      effective="March 1, 2025"
      intro={`${SITE_CONFIG.name} is a security company. The security of your data and our platform is not a compliance exercise. It is the foundation of everything we build. This page describes our security architecture, the compliance frameworks our platform is designed to support, and how to report vulnerabilities responsibly.`}
      sections={[
        {
          heading: "Compliance frameworks and audits",
          body: (
            <>
              <p><strong className="text-foreground">SOC 2 Type II.</strong> {SITE_CONFIG.name} is designed to support annual third-party audits against the SOC 2 Type II Trust Services Criteria (Security, Availability, Confidentiality, Processing Integrity). When the deploying organisation has completed an audit, executive summaries can be made available to customers under NDA. Contact {SITE_CONFIG.email.security} for current documentation.</p>
              <p><strong className="text-foreground">ISO 27001.</strong> The platform&apos;s Information Security Management System (ISMS) is designed to align with ISO/IEC 27001:2022. ISMS scope, statement of applicability, and any certification status held by the deploying organisation can be shared with customers under NDA.</p>
              <p><strong className="text-foreground">Penetration testing.</strong> The platform supports a programme of independent third-party penetration testing covering network, application, and API layers. Where the deploying organisation runs such a programme, executive summaries of the most recent test can typically be provided to customers under NDA.</p>
            </>
          ),
        },
        {
          heading: "Infrastructure and data security",
          body: (
            <>
              <p><strong className="text-foreground">Cloud infrastructure.</strong> {SITE_CONFIG.name} is designed to deploy on a Tier 1 cloud provider across multiple regions with active-active multi-AZ failover and cross-region disaster recovery. Customer data residency options are aligned to your jurisdiction and documented in your order form. Customer data is never transferred across regions without explicit written consent.</p>
              <p><strong className="text-foreground">Encryption.</strong> All data is encrypted in transit using TLS 1.3 (minimum). All data at rest is encrypted using AES-256 via your cloud provider&apos;s key management service, with customer-managed key (CMK) support available on Enterprise plans. Encryption keys are rotated annually or upon any suspected compromise.</p>
              <p><strong className="text-foreground">Network security.</strong> Our production environment is isolated in a VPC with no public-facing administrative interfaces. All ingress is mediated by a WAF with DDoS protection. Internal service-to-service communication uses mutual TLS. Network access logs are retained for 12 months.</p>
              <p><strong className="text-foreground">Backups.</strong> Customer data is backed up every 6 hours to geographically separate storage with 30-day point-in-time recovery. Backups are encrypted with a separate key hierarchy from production. Restoration is tested monthly.</p>
            </>
          ),
        },
        {
          heading: "Access controls",
          body: (
            <>
              <p><strong className="text-foreground">Employee access.</strong> No {SITE_CONFIG.name} employee has standing access to customer data. Access to production systems requires a time-limited, manager-approved just-in-time (JIT) grant that expires after 8 hours. All production access is logged, monitored, and reviewed weekly by our security team.</p>
              <p><strong className="text-foreground">Authentication.</strong> All {SITE_CONFIG.name} staff use phishing-resistant multi-factor authentication (FIDO2 hardware security keys and platform passkeys) for access to internal systems. Passwords alone are not accepted for access to any system containing customer data. Contractor access follows the same policy.</p>
              <p><strong className="text-foreground">Background screening.</strong> All employees and contractors with access to production systems undergo pre-employment background screening appropriate to their role and jurisdiction.</p>
            </>
          ),
        },
        {
          heading: "Vulnerability disclosure and bug bounty",
          body: (
            <>
              <p>{SITE_CONFIG.name} maintains a responsible disclosure programme. If you discover a security vulnerability in our platform or website, we ask that you report it to {SITE_CONFIG.email.security} with the subject line &apos;Vulnerability Report&apos;. Please include: a description of the vulnerability, steps to reproduce, and your assessment of the potential impact.</p>
              <p>We commit to: acknowledging your report within 24 hours; providing an initial severity assessment within 72 hours; keeping you informed of remediation progress; and, with your permission, crediting you in our security changelog upon resolution.</p>
              <p>We ask that you do not publicly disclose the vulnerability before we have had a reasonable opportunity to remediate it (typically 90 days for critical issues). We will not pursue legal action against researchers acting in good faith under this policy.</p>
            </>
          ),
        },
        {
          heading: "Incident response",
          body: (
            <>
              <p>{SITE_CONFIG.name} maintains a documented incident response plan tested via tabletop exercises twice per year. Our incident severity taxonomy aligns with our own threat platform, Critical (P1), High (P2), Medium (P3), Low (P4).</p>
              <p>In the event of a security incident affecting customer data, we will: notify affected customers within 72 hours of determining a breach has occurred; provide a full incident report within 30 days of resolution, including root cause analysis and remediation steps; and co-operate fully with any regulatory investigation.</p>
            </>
          ),
        },
        {
          heading: "Subprocessor security",
          body: (
            <p>All third-party subprocessors undergo security review before onboarding and annually thereafter. We require all subprocessors with access to customer data to maintain SOC 2 Type II or ISO 27001 certification, sign a Data Processing Agreement, and notify us within 24 hours of any security incident affecting {SITE_CONFIG.name} customer data. Our current subprocessor list (covering cloud hosting, monitoring, email delivery, payments, and status communication) is maintained at <a href={SITE_CONFIG.legal.subprocessorsUrl} className="underline underline-offset-2 hover:text-foreground transition-colors">{SITE_CONFIG.legal.subprocessorsUrl}</a>.</p>
          ),
        },
        {
          heading: "Physical security",
          body: (
            <p>{SITE_CONFIG.name} does not operate its own data centres. All physical infrastructure is hosted in multi-region facilities operated by our cloud provider, which maintain their own third-party certifications (see your provider&apos;s compliance page). Physical access to these facilities is controlled by the cloud provider. {SITE_CONFIG.name} offices are access-controlled, monitored, and subject to a clean-desk policy. Laptops are encrypted with full-disk encryption and remotely wipeable.</p>
          ),
        },
      ]}
    />
  );
}

