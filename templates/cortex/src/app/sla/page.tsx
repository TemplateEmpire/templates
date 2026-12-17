import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { LegalContent } from "@/components/sections/legal-content";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Service Level Agreement",
  description: "Cortex platform uptime guarantees and support response times.",
};

export default function SlaPage() {
  const sections = [
    { heading: "Uptime Commitment", body: "Cortex guarantees 99.9% monthly uptime for Pro plans and 99.99% for Enterprise plans. Uptime is measured as the percentage of time the Agent Runtime, Trace Ingestion, and Dashboard API services are available, excluding scheduled maintenance windows." },
    { heading: "Scheduled Maintenance", body: "Maintenance windows are announced at least 72 hours in advance via the status page and email notification. Maintenance is typically performed during low-traffic periods (Sundays 02:00-06:00 UTC). Scheduled maintenance is excluded from uptime calculations." },
    { heading: "Incident Response", body: "Pro plan: P1 incidents acknowledged within 1 hour, resolved within 4 hours. Enterprise plan: P1 incidents acknowledged within 15 minutes, resolved within 1 hour, with dedicated incident manager assigned." },
    { heading: "Service Credits", body: "If monthly uptime falls below the guaranteed threshold, affected customers receive service credits: 10% credit for 99.0-99.9% uptime, 25% credit for 95.0-99.0% uptime, 50% credit for below 95.0% uptime. Credits are applied to the next billing cycle." },
    { heading: "Exclusions", body: "The following are excluded from uptime calculations: scheduled maintenance, force majeure events, issues caused by customer infrastructure or third-party services, and beta/preview features explicitly marked as non-production." },
    { heading: "Support Channels", body: `Pro: email support (${SITE_CONFIG.contact.email}) with 4-hour response time. Enterprise: dedicated chat channel, phone support, and named technical account manager with 30-minute response time during business hours.` },
  ];

  return (
    <SiteShell>
      <LegalContent title="Service Level Agreement" lastUpdated="January 10, 2026" sections={sections} />
    </SiteShell>
  );
}
