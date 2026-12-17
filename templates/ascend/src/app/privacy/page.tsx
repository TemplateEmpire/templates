/* DEMO_CONTENT — Replace placeholder addresses + sections with your
 * actual privacy practices and legal counsel-approved wording. */
import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { SITE_CONFIG } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `${SITE_CONFIG.name} privacy policy: how we collect, use, and protect your data.`,
};

export default function PrivacyPage() {
  return (
    <SiteShell>
      <article className="cv-auto bg-(--bg-base)" style={{ paddingTop: 'clamp(4rem, 8vh, 10rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="mx-auto max-w-3xl px-4 sm:px-6">
          <h1 className="text-3xl font-bold text-(--text-primary) sm:text-4xl mb-2">Privacy Policy</h1>
          <p className="text-sm text-(--text-tertiary) mb-10">Last updated: [REPLACE WITH DATE OF YOUR LAST POLICY REVIEW]</p>

          <div className="prose-like space-y-8">
            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">1. Information We Collect</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                We collect information you provide directly: name, email address, company name, and role when you create an account. We also collect usage data such as pages visited, courses started, and feature interactions to improve the learning experience.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">2. How We Use Your Data</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                Your data is used to provide and improve the {SITE_CONFIG.name} service, personalise learning recommendations, generate analytics for L&D administrators, and communicate product updates. We never sell personal data to third parties.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">3. Data Retention</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                We retain account data for as long as your organisation maintains an active subscription. Upon cancellation, data is retained for 90 days to allow for reactivation, then permanently deleted. Learner progress data can be exported at any time via CSV or API.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">4. Data Security</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                All data is encrypted in transit (TLS 1.3) and at rest (AES-256). Data is stored in EU (Frankfurt) or US (Virginia) data centres based on your preference.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">5. Your Rights</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                Under GDPR, you have the right to access your personal data, the right to rectify inaccurate data, the right to delete your data, the right to restrict processing, the right to data portability, the right to object to processing, the right not to be subject to a decision based solely on automated processing, including profiling, that produces legal or similarly significant effects (GDPR Art. 22; you may request human review, contest the decision, and express your point of view), and the right to lodge a complaint with a supervisory authority. Contact {SITE_CONFIG.contact.privacy} to exercise any of these rights. We respond to all requests within 30 days.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">6. Your Rights: California &amp; US State Privacy Laws</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                {`If you are a resident of California (CCPA/CPRA), Colorado, Connecticut, Texas, Virginia, Oregon, or another US state with a comprehensive consumer-privacy law, you have the following rights, subject to certain exceptions: Right to Know / Access. You may request the categories and specific pieces of personal information we have collected about you, the sources of that information, the business or commercial purpose for collecting it, and the categories of third parties with whom we share it. Right to Delete: you may request deletion of the personal information we have collected from you, subject to our legal retention obligations. Right to Correct: you may request correction of inaccurate personal information we maintain about you. Right to Opt Out of Sale or Sharing. We do not sell your personal information for money. If we share personal information for cross-context behavioural advertising, you may opt out at any time via our "Do Not Sell or Share My Personal Information" page (linked in the footer where applicable). We also recognise the Global Privacy Control (GPC) signal as an opt-out, as described in our Do Not Track and Global Privacy Control section. Right to Limit Use of Sensitive Personal Information, where we process sensitive personal information, you may direct us to limit its use to that which is necessary to provide the Service. Right to Non-Discrimination: we will not discriminate or retaliate against you for exercising any of these rights. To exercise these rights, contact us at ${SITE_CONFIG.contact.privacy} or use the "Do Not Sell or Share My Personal Information" page. We may need to verify your identity before responding, and you may use an authorised agent. We respond to verifiable requests to know, delete, or correct within 45 days (extendable by a further 45 days where reasonably necessary). Requests to opt out of sale or sharing, or to limit the use of sensitive personal information, are honoured as soon as feasible and no later than 15 business days, consistent with our Do Not Sell or Share My Personal Information page.`}
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">7. Do Not Track and Global Privacy Control</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                We honour Global Privacy Control (GPC) where legally required. We do not currently respond to Do Not Track (DNT) browser signals because no common technical standard defines how websites should interpret them.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">8. Cookies</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                We use essential cookies for authentication and preferences. Analytics cookies (opt-in) help us understand usage patterns. We do not use advertising cookies or share cookie data with third parties.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-semibold text-(--text-primary) mb-3">9. Contact</h2>
              <p className="text-sm text-(--text-secondary) leading-relaxed">
                For privacy enquiries, contact our Data Protection Officer at {SITE_CONFIG.contact.privacy}. You can also write to us at {SITE_CONFIG.legalEntity.registeredAddress}.
              </p>
            </section>
          </div>
        </div>
      </article>
    </SiteShell>
  );
}
