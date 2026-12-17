import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { LegalContent } from "@/components/sections/legal-content";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms of service for the Cortex platform.",
};

export default function TermsPage() {
  return (
    <SiteShell>
      <LegalContent
        title="Terms of Service"
        lastUpdated="March 1, 2026"
        sections={[
          {
            heading: "1. Acceptance of Terms",
            body: "By accessing or using the Cortex platform (the Service), you agree to be bound by these Terms of Service. If you do not agree, do not use the Service.",
          },
          {
            heading: "2. Service Description",
            body: "Cortex provides a multi-agent AI orchestration and governance platform, including agent monitoring, approval gates, reasoning trace logs, and related tools. The Platform is provided on an as-available basis.",
          },
          {
            heading: "3. Account Registration",
            body: "You must provide accurate information when creating an account. You are responsible for maintaining the confidentiality of your credentials and for all activity under your account. Notify us immediately of any unauthorised use.",
          },
          {
            heading: "4. Acceptable Use",
            body: "You agree not to: (a) reverse-engineer, decompile, or disassemble any part of the Service; (b) use the Service for unlawful purposes; (c) exceed rate limits or attempt to circumvent access controls; (d) transmit malicious code or interfere with the Service's operation.",
          },
          {
            heading: "5. Data and Privacy",
            body: "Your use of the Service is also governed by our Privacy Policy. Agent traces, logs, and metadata you submit remain your property. We process this data solely to provide and improve the Service.",
          },
          {
            heading: "6. Fees and Billing",
            body: "Paid plans are billed in advance on a monthly or annual basis. All fees are non-refundable except as required by law. We may change pricing with 30 days' notice.",
          },
          {
            heading: "7. Intellectual Property",
            body: "Cortex retains all rights to the Platform, documentation, and branding. You retain ownership of your data, agent configurations, and custom integrations.",
          },
          {
            heading: "8. Limitation of Liability",
            body: "To the maximum extent permitted by law, Cortex shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the Service. Our total liability is limited to the fees paid in the 12 months preceding the claim.",
          },
          {
            heading: "9. Termination",
            body: "Either party may terminate this agreement with 30 days' written notice. We may suspend access immediately for violations of these Terms. Upon termination, you may export your data within 30 days.",
          },
          {
            heading: "10. Changes to Terms",
            body: "We may update these Terms from time to time. Material changes will be communicated via email or in-app notification at least 14 days before taking effect.",
          },
        ]}
      />
    </SiteShell>
  );
}
