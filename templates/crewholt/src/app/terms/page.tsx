import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { PageEntrance } from "@/components/ui/page-entrance";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: `Terms and conditions for using the ${SITE_CONFIG.name} platform.`,
};

const SECTIONS = [
  {
    title: "1. Acceptance of Terms",
    content:
      "By accessing or using the Crewholt platform, you agree to be bound by these Terms of Service. If you are using Crewholt on behalf of an organisation, you represent that you have authority to bind that organisation to these terms.",
  },
  {
    title: "2. Account Registration",
    content:
      "You must provide accurate, complete information when creating an account. You are responsible for maintaining the security of your account credentials and for all activity under your account. Notify us immediately of any unauthorised access.",
  },
  {
    title: "3. Permitted Use",
    content:
      "You may use Crewholt solely for lawful internal human resources management purposes. You may not resell, sublicense, or make the platform available to third parties, reverse engineer the software, or use it to store data unrelated to HR operations.",
  },
  {
    title: "4. Data Ownership",
    content:
      "You retain all ownership rights to your data. Crewholt does not claim any intellectual property rights over the employee data, documents, or content you add to the platform. We process your data solely to provide the service.",
  },
  {
    title: "5. Service Availability",
    content:
      "We target 99.9% uptime for Growth plans and 99.99% for Enterprise plans. Scheduled maintenance windows are communicated 48 hours in advance. We are not liable for downtime caused by force majeure, third-party service failures, or your own systems.",
  },
  {
    title: "6. Payment Terms",
    content:
      "Paid plans are billed monthly or annually in advance. Prices are per active employee. You may upgrade or downgrade at any time; changes take effect at the next billing cycle. Refunds are not provided for partial months.",
  },
  {
    title: "7. Termination",
    content:
      "Either party may terminate this agreement with 30 days written notice. Upon termination, you may export your data for 30 days. After that period, all data is permanently deleted in accordance with our Privacy Policy.",
  },
  {
    title: "8. Limitation of Liability",
    content:
      "To the maximum extent permitted by law, Crewholt's total liability is limited to the fees paid in the 12 months preceding the claim. We are not liable for indirect, incidental, or consequential damages.",
  },
  {
    title: "9. Governing Law and Dispute Resolution",
    content:
      `IMPORTANT NOTICE: ARBITRATION AGREEMENT, CLASS ACTION WAIVER, AND JURY TRIAL WAIVER. The dispute-resolution clause below requires you to resolve disputes through individual binding arbitration rather than in court, waives your right to participate in a class, collective, or representative action, and waives your right to a jury trial. You may opt out of this arbitration agreement by sending written notice to ${SITE_CONFIG.contact.legal} (or our registered address) within 30 days of first accepting these Terms. If you opt out, neither party will be bound by the arbitration provisions, but the remainder of these Terms will continue to apply.\n\nThese terms are governed by the laws of the State of Delaware, United States. Any disputes shall be resolved through binding arbitration in San Francisco, California.`,
  },
];

export default function TermsPage() {
  return (
    <SiteShell>
      <div
        style={{
          paddingTop: "clamp(7rem, 10vh, 9rem)",
          paddingBottom: "clamp(3rem, 6vh, 8rem)",
        }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <PageEntrance>
            <h1
              className="font-bold text-(--text-primary) mb-2"
              style={{ fontSize: "var(--step-4)" }}
            >
              Terms of Service
            </h1>
            <p className="text-sm text-(--text-tertiary) mb-10">
              Last updated: April 1, 2026
            </p>

            <div className="space-y-8">
              {SECTIONS.map((s) => (
                <section key={s.title}>
                  <h2 className="font-semibold text-(--text-primary) text-base mb-2">
                    {s.title}
                  </h2>
                  <p className="text-sm text-(--text-secondary) leading-relaxed">
                    {s.content}
                  </p>
                </section>
              ))}
            </div>

            <p className="mt-12 text-sm text-(--text-tertiary)">
              Questions? Email{" "}
              <a
                href={`mailto:${SITE_CONFIG.contact.legal}`}
                className="text-(--brand-rose) underline underline-offset-4"
              >
                {SITE_CONFIG.contact.legal}
              </a>
            </p>
          </PageEntrance>
        </div>
      </div>
    </SiteShell>
  );
}
