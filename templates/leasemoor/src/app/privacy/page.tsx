/* DEMO_CONTENT — Replace placeholder sections with your actual privacy
 * practices and legal-counsel-approved wording. */
import type { Metadata } from "next";
import SiteShell from "@/components/layout/site-shell";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `${SITE_CONFIG.name} privacy policy: how we collect, use, and protect your data.`,
};

const SECTIONS = [
  { title: "Information We Collect", body: "We collect information you provide directly (name, email, property data) and information generated through your use of the platform (usage analytics, device info, IP address). We do not sell your data to third parties." },
  { title: "How We Use Your Information", body: `Your data is used to operate the ${SITE_CONFIG.name} platform, process payments, send transactional communications, and improve our services. Property and tenant data is stored securely and only accessible to authorised users on your account.` },
  { title: "Data Sharing", body: "We share data only with service providers essential to platform operation (payment processing, email delivery, cloud hosting). All providers are contractually bound to protect your data." },
  { title: "Data Security", body: "All data is encrypted at rest (AES-256) and in transit (TLS 1.3). We monitor the platform continuously. Access controls are role-based with MFA required for all admin accounts." },
  { title: "Data Retention", body: "Active account data is retained for the duration of your subscription. Upon account deletion, personal data is purged within 30 days. Financial records are retained for 7 years per regulatory requirements." },
  { title: "Your Rights", body: `You have the right to access your personal data, the right to correction, the right to deletion, the right to restrict processing, the right to data portability, the right to object to processing, the right not to be subject to a decision based solely on automated processing, including profiling, that produces legal or similarly significant effects (GDPR Art. 22; you may request human review, contest the decision, and express your point of view), and the right to lodge a complaint with a supervisory authority. Email ${SITE_CONFIG.contact.privacy} to exercise these rights. California residents have additional rights under CCPA.` },
  { title: "Do Not Track and Global Privacy Control", body: "We honour Global Privacy Control (GPC) where legally required. We do not currently respond to Do Not Track (DNT) browser signals because no common technical standard defines how websites should interpret them." },
  { title: "Cookies", body: "We use essential cookies for authentication and session management. Analytics cookies (opt-in only) help us understand platform usage. You can manage cookie preferences at any time from your account settings." },
  { title: "Changes to This Policy", body: "We may update this policy periodically. Material changes will be communicated via email and in-app notification at least 30 days before taking effect." },
];

export default function PrivacyPage() {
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
              Privacy Policy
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
                Questions about privacy? Contact us at{" "}
                <a
                  href={`mailto:${SITE_CONFIG.contact.privacy}`}
                  className="underline underline-offset-4"
                  style={{ color: "var(--brand-accent-text)" }}
                >
                  {SITE_CONFIG.contact.privacy}
                </a>
              </p>
            </div>
          </div>
        </section>
      </div>
    </SiteShell>
  );
}
