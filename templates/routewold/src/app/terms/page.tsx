/* DEMO_CONTENT — placeholder terms of service. All copy is illustrative;
 * have your own legal counsel review a real ToS before publishing.
 * Brand/legal-entity fields come from SITE in src/lib/site.ts. */
import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms and conditions for using the ${SITE.name} fleet management platform.`,
};

export default function TermsPage() {
  return (
    <SiteShell>
      <div style={{ paddingTop: "clamp(5rem, 10vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }} className="px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <Badge variant="blue" className="inline-flex mb-4">Legal</Badge>
          <h1 className="font-bold text-[var(--text-primary)] mb-3" style={{ fontSize: "var(--fs-4xl)" }}>Terms of Service</h1>
          <p className="text-sm text-[var(--text-tertiary)] mb-10">Last updated: 1 June 2025</p>

          <div className="space-y-8">
            {[
              { heading: "1. Acceptance of Terms", body: `By accessing or using ${SITE.name}, you agree to be bound by these Terms of Service. If you are using ${SITE.name} on behalf of an organisation, you represent that you have authority to bind that organisation to these terms.` },
              { heading: "2. Service Description", body: `${SITE.name} provides a fleet management and logistics platform including GPS tracking, route optimisation, shipment management, warehouse inventory, and related services. The platform is provided as a cloud-hosted SaaS product.` },
              { heading: "3. Account Responsibilities", body: "You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account. You agree to notify us immediately of any unauthorised use." },
              { heading: "4. Acceptable Use", body: "You agree not to use the platform for any unlawful purpose, to interfere with other users, to attempt to gain unauthorised access to our systems, or to reverse-engineer any part of the service." },
              { heading: "5. Data Ownership", body: `You retain all rights to the data you upload to ${SITE.name}. We claim no ownership over your fleet data, shipment records, or other business data. We use your data solely to provide the services you have requested.` },
              { heading: "6. Payment Terms", body: "Paid plans are billed monthly or annually as selected. Prices are per vehicle per month. All fees are non-refundable except as required by applicable law. We may change pricing with 30 days notice." },
              { heading: "7. Service Level", body: "We target 99.9% uptime for paid plans. Scheduled maintenance windows are communicated at least 48 hours in advance. The SLA does not cover downtime caused by factors outside our control." },
              { heading: "8. Limitation of Liability", body: `To the maximum extent permitted by law, ${SITE.legal.company} shall not be liable for any indirect, incidental, special, or consequential damages arising from your use of the service.` },
              { heading: "9. Termination", body: "Either party may terminate at any time. Upon termination, your data will be available for export for 30 days. After that period, it will be permanently deleted." },
              { heading: "10. Governing Law", body: "These terms are governed by the laws of England and Wales. Any disputes shall be subject to the exclusive jurisdiction of the courts of England and Wales." },
            ].map((section) => (
              <section key={section.heading}>
                <h2 className="font-semibold text-[var(--text-primary)] mb-2" style={{ fontSize: "var(--fs-lg)" }}>{section.heading}</h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{section.body}</p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </SiteShell>
  );
}
