import type { Metadata } from "next";
import { LegalPage } from "@/components/legal/legal-page";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = { title: "Terms of Service" };

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

export default function TermsPage() {
  return (
    <LegalPage
      badge="Legal · Terms"
      title="Terms of Service"
      lastUpdated="March 1, 2025"
      effective="March 1, 2025"
      intro={`These Terms of Service ('Terms') form a binding agreement between ${SITE_CONFIG.legalEntity.companyName} ('${SITE_CONFIG.name}') and the organisation or individual ('Customer') accessing or using the ${SITE_CONFIG.name} platform and related services. By activating an account or accessing the platform, you agree to these Terms. If you do not agree, do not use the platform.`}
      sections={[
        {
          heading: "The platform and subscription",
          body: (
            <>
              <p>{SITE_CONFIG.name} grants Customer a non-exclusive, non-transferable, limited right to access and use the {SITE_CONFIG.name} security operations platform for Customer&apos;s internal security operations purposes during the subscription term. The platform includes the dashboard, SIEM, EDR management, SOAR automation, compliance reporting, and threat intelligence modules as specified in the applicable Order Form.</p>
              <p>All subscriptions are subject to the usage limits in the Order Form (e.g., number of endpoints, log ingestion volume, API rate limits). Customer is responsible for ensuring its use does not exceed these limits. Excess usage will be invoiced at the overage rates in the Order Form.</p>
            </>
          ),
        },
        {
          heading: "Account responsibilities",
          body: (
            <>
              <p>Customer is responsible for all activity occurring under its account. Customer must maintain the confidentiality of administrator credentials, promptly notify {SITE_CONFIG.name} of any suspected unauthorised access, and ensure all users accessing the platform are authorised employees or contractors of Customer.</p>
              <p>Customer must not: share credentials between multiple individuals; use the platform for any unlawful purpose or in a manner that violates any applicable law or regulation; attempt to reverse-engineer, decompile, or derive the source code of the platform; use the platform to process data on behalf of third parties without a written agreement with {SITE_CONFIG.name}.</p>
            </>
          ),
        },
        {
          heading: "Customer data and security telemetry",
          body: (
            <>
              <p>Customer retains all rights to data it uploads or generates through the platform (&apos;Customer Data&apos;), including security telemetry, alert records, and configuration data. {SITE_CONFIG.name} processes Customer Data solely to deliver and improve the services under these Terms and as described in the Privacy Policy.</p>
              <p>Customer represents that it has all rights necessary to provide Customer Data to {SITE_CONFIG.name}, and that processing such data does not violate any applicable law or third-party rights. {SITE_CONFIG.name} will not disclose Customer Data to third parties except as required by law or as described in the Privacy Policy.</p>
            </>
          ),
        },
        {
          heading: "Service levels and availability",
          body: (
            <>
              <p>{SITE_CONFIG.name} commits to 99.9% monthly uptime for the core platform, excluding scheduled maintenance windows announced at least 48 hours in advance. In the event of a service disruption attributable to {SITE_CONFIG.name}, Customer may request a service credit equal to 5% of the monthly fee for each hour of downtime beyond the SLA threshold, up to a maximum of 30% of the monthly fee in any calendar month.</p>
              <p>Service credits are the sole and exclusive remedy for SLA failures. Credits are not applicable where downtime results from Customer&apos;s actions, third-party integrations outside {SITE_CONFIG.name}&apos;s control, or force majeure events.</p>
            </>
          ),
        },
        {
          heading: "Billing and payment",
          body: (
            <>
              <p>Subscription fees are invoiced annually in advance or monthly, as selected at sign-up. All invoices are due within 30 days of the invoice date. Undisputed overdue amounts accrue interest at 1.5% per month. {SITE_CONFIG.name} reserves the right to suspend access to the platform after 15 days&apos; written notice if an undisputed invoice remains unpaid.</p>
              <p>Fees are non-refundable except as expressly stated in the Order Form or as required by applicable law. Annual subscriptions cancelled before the end of the term are not eligible for pro-rata refunds of prepaid fees.</p>
            </>
          ),
        },
        {
          heading: "Intellectual property",
          body: (
            <p>{SITE_CONFIG.name} retains all rights, title, and interest in the platform, including all underlying software, algorithms, detection rules, machine learning models, and documentation. Nothing in these Terms transfers ownership of any {SITE_CONFIG.name} intellectual property to Customer. Customer grants {SITE_CONFIG.name} a limited licence to use Customer Data solely as necessary to provide the services. {SITE_CONFIG.name} may use anonymised, aggregated data derived from the platform to improve threat detection capabilities.</p>
          ),
        },
        {
          heading: "Confidentiality",
          body: (
            <p>Each party agrees to keep confidential all non-public information disclosed by the other party that is designated as confidential or that reasonably should be understood to be confidential given the nature of the information and circumstances of disclosure. This obligation survives termination of these Terms for a period of three years, except for trade secrets, which remain protected indefinitely.</p>
          ),
        },
        {
          heading: "Limitation of liability",
          body: (
            <>
              <p>To the maximum extent permitted by law, {SITE_CONFIG.name}&apos;s total cumulative liability to Customer for any claims arising under or related to these Terms (whether in contract, tort, or otherwise) shall not exceed the total fees paid or payable by Customer in the 12 months preceding the event giving rise to the claim.</p>
              <p>Neither party shall be liable for any indirect, incidental, special, consequential, or punitive damages, including loss of revenue, loss of data, or loss of business, even if advised of the possibility of such damages. These limitations do not apply to (a) Customer&apos;s payment obligations; (b) either party&apos;s indemnification obligations; or (c) damages arising from wilful misconduct or gross negligence.</p>
            </>
          ),
        },
        {
          heading: "Term and termination",
          body: (
            <>
              <p>These Terms commence on the date Customer first accesses the platform and continue for the subscription term specified in the Order Form, renewing automatically for successive periods of equal length unless either party provides 30 days&apos; written notice of non-renewal before the end of the current term.</p>
              <p>Either party may terminate these Terms immediately upon written notice if the other party materially breaches these Terms and fails to cure the breach within 30 days of receiving written notice. Upon termination, Customer&apos;s access is suspended, and {SITE_CONFIG.name} will make Customer Data available for export for 90 days, after which it will be securely deleted.</p>
            </>
          ),
        },
        {
          heading: "Governing law and disputes",
          body: (
            <>
              <p><strong>IMPORTANT NOTICE: ARBITRATION AGREEMENT, CLASS ACTION WAIVER, AND JURY TRIAL WAIVER.</strong> The dispute-resolution clause below requires you to resolve disputes through individual binding arbitration rather than in court, waives your right to participate in a class, collective, or representative action, and waives your right to a jury trial. You may opt out of this arbitration agreement by sending written notice to {SITE_CONFIG.email.legal} within 30 days of first accepting these Terms. If you opt out, neither party will be bound by the arbitration provisions, but the remainder of these Terms will continue to apply.</p>
              <p>{`These Terms are governed by the laws of the ${SITE_CONFIG.legalEntity.jurisdiction}, without regard to conflict of law principles. Any dispute arising under these Terms that cannot be resolved by good-faith negotiation within 30 days shall be submitted to binding arbitration under the JAMS Streamlined Arbitration Rules, conducted in San Francisco, California. The prevailing party in any arbitration or litigation is entitled to recover its reasonable legal fees and costs.`}</p>
            </>
          ),
        },
      ]}
    />
  );
}

