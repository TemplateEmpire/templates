import type { Metadata } from "next";
import SiteShell from "@/components/layout/site-shell";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `${SITE_CONFIG.name} terms of service: the agreement governing use of the platform.`,
};

const SECTIONS = [
  { title: "Acceptance of Terms", body: `By creating an account or using the ${SITE_CONFIG.name} platform, you agree to these Terms of Service and our Privacy Policy. If you are using ${SITE_CONFIG.name} on behalf of a company, you represent that you have authority to bind that entity.` },
  { title: "Account Responsibilities", body: `You are responsible for maintaining the security of your account credentials. Notify us immediately at ${SITE_CONFIG.contact.security} if you suspect unauthorised access. You must be at least 18 years of age to use the platform.` },
  { title: "Acceptable Use", body: `You agree to use ${SITE_CONFIG.name} only for lawful property management and real estate activities. You may not use the platform to store or transmit malicious code, violate fair housing laws, or engage in discriminatory practices.` },
  { title: "Subscription & Billing", body: "Paid plans are billed monthly or annually as selected. You may upgrade, downgrade, or cancel at any time. Cancellation takes effect at the end of the current billing period. No refunds are issued for partial periods." },
  { title: "Data Ownership", body: "You retain full ownership of all data you upload to Leasemoor, including property listings, tenant information, financial records, and documents. We do not claim any intellectual property rights over your content." },
  { title: "Service Availability", body: `We target 99.9% uptime for the ${SITE_CONFIG.name} platform. Scheduled maintenance windows are communicated 48 hours in advance. We are not liable for downtime caused by factors beyond our reasonable control.` },
  { title: "Limitation of Liability", body: `${SITE_CONFIG.name} is provided 'as is' without warranty of any kind. Our total liability for any claim arising from use of the platform is limited to the amount you paid us in the 12 months preceding the claim.` },
  { title: "Termination", body: "Either party may terminate the agreement at any time. Upon termination, you may export your data within 30 days. After 30 days, we will delete your data in accordance with our Privacy Policy." },
  { title: "Governing Law", body: "These terms are governed by the laws of the State of California, without regard to conflict of law principles. Any disputes will be resolved in the state or federal courts located in San Francisco County." },
];

export default function TermsPage() {
  return (
    <SiteShell>
      <div>
        <section
          className="section-py-lg px-4 border-b"
          style={{ borderColor: "var(--scrim-white-06)" }}
        >
          <div className="mx-auto max-w-2xl">
            <p
              className="text-sm font-semibold uppercase tracking-widest mb-4"
              style={{ color: "var(--brand-accent-text)" }}
            >
              Legal
            </p>
            <h1
              className="font-display text-(length:--step-4) font-bold tracking-tight mb-4"
              style={{ color: "var(--text-primary)" }}
            >
              Terms of Service
            </h1>
            <p className="text-sm" style={{ color: "var(--text-tertiary)" }}>
              Last updated: January 15, 2026
            </p>
          </div>
        </section>

        <section className="section-py px-4">
          <div className="mx-auto max-w-2xl space-y-10">
            {SECTIONS.map((s, i) => (
              <div key={s.title}>
                <h2
                  className="font-semibold text-base mb-3"
                  style={{ color: "var(--text-primary)" }}
                >
                  {i + 1}. {s.title}
                </h2>
                <p
                  className="text-sm leading-relaxed"
                  style={{ color: "var(--text-secondary)" }}
                >
                  {s.body}
                </p>
              </div>
            ))}

            <div
              className="rounded-2xl border p-6"
              style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
            >
              <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
                Questions about these terms? Contact us at{" "}
                <a
                  href={`mailto:${SITE_CONFIG.contact.legal}`}
                  className="underline underline-offset-4"
                  style={{ color: "var(--brand-accent-text)" }}
                >
                  {SITE_CONFIG.contact.legal}
                </a>
              </p>
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
