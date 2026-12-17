/* DEMO_CONTENT — placeholder privacy policy. All copy is illustrative
 * only; replace with a policy reviewed by your own legal counsel
 * before publishing. SITE.legal.company + SITE.contact.* are the single
 * source of truth for brand-related fields; edit src/lib/site.ts to
 * rebrand. */
import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Badge } from "@/components/ui/badge";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE.name} collects, uses, and protects your data.`,
};

export default function PrivacyPage() {
  return (
    <SiteShell>
      <div
        style={{ paddingTop: "clamp(5rem, 10vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
        className="px-4 sm:px-6 lg:px-8"
      >
        <div className="mx-auto max-w-3xl">
          <Badge variant="blue" className="inline-flex mb-4">Legal</Badge>
          <h1
            className="font-bold text-[var(--text-primary)] mb-3"
            style={{ fontSize: "var(--fs-4xl)" }}
          >
            Privacy Policy
          </h1>
          <p className="text-sm text-[var(--text-tertiary)] mb-10">Last updated: 1 June 2025</p>

          <div className="prose-fleet space-y-10">

            {/* 1–5 + 8: rendered from array for brevity */}
            {[
              {
                heading: "1. Information We Collect",
                body: "We collect information you provide directly to us, such as when you create an account, add vehicles, or contact support. This includes your name, email address, company name, phone number, and fleet data (vehicle positions, routes, shipment details). We also collect usage data automatically, including IP address, browser type, and pages visited.",
              },
              {
                heading: "2. How We Use Your Information",
                body: "We use the information we collect to provide, maintain, and improve our services; process transactions; send transactional communications; respond to support requests; and monitor for security threats. Fleet GPS data is used solely to provide the tracking and routing services you have requested.",
              },
              {
                heading: "3. Data Sharing",
                body: "We do not sell your personal data. We share information only with service providers who help us operate the platform (hosting, analytics, payment processing), when required by law, or with your explicit consent. Fleet tracking data is never shared with third parties.",
              },
              {
                heading: "4. Data Retention",
                body: `We retain your account data for as long as your account is active. Fleet tracking history is retained for 12 months by default. You may request deletion of your data at any time by contacting ${SITE.contact.privacy}.`,
              },
              {
                heading: "5. Security",
                body: "We implement industry-standard security measures including TLS encryption in transit, AES-256 encryption at rest, role-based access controls, and regular security audits.",
              },
              {
                heading: "7. Cookies",
                body: "We use essential cookies for authentication and session management. Analytics cookies are only set with your consent. You can manage cookie preferences at any time through the cookie banner.",
              },
              {
                heading: "9. Contact",
                body: `For privacy-related enquiries, contact our Data Protection Officer at ${SITE.contact.privacy} or write to: ${SITE.legal.company}, ${SITE.contact.address}.`,
              },
            ].map((section) => (
              <section key={section.heading}>
                <h2
                  className="font-semibold text-[var(--text-primary)] mb-2"
                  style={{ fontSize: "var(--fs-lg)" }}
                >
                  {section.heading}
                </h2>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                  {section.body}
                </p>
              </section>
            ))}

            {/* 6. Your Rights (UK & EU GDPR) — enumerated individually */}
            <section id="gdpr-rights">
              <h2
                className="font-semibold text-[var(--text-primary)] mb-3"
                style={{ fontSize: "var(--fs-lg)" }}
              >
                6. Your Rights (UK &amp; EU GDPR)
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
                If you are located in the UK or European Economic Area, you have the following
                rights under UK GDPR / EU GDPR. To exercise any of these rights, contact{" "}
                <a
                  href={`mailto:${SITE.contact.privacy}`}
                  className="underline text-[var(--accent-text)]"
                >
                  {SITE.contact.privacy}
                </a>
                . We will respond within one calendar month.
              </p>
              <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
                <li>
                  <strong className="text-[var(--text-primary)]">Right of access</strong>: You
                  may obtain a copy of the personal data we hold about you and information about
                  how we process it.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">Right to rectification</strong>{" "}: You may have inaccurate or incomplete personal data corrected.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">
                    Right to erasure (&ldquo;right to be forgotten&rdquo;)
                  </strong>{" "}: You may request deletion of your personal data where we no longer have a
                  lawful basis to retain it, or where you withdraw consent that was the sole
                  legal basis.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">
                    Right to restrict processing
                  </strong>{" "}: You may ask us to pause processing your data while a dispute or objection is
                  being resolved.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">
                    Right to data portability
                  </strong>{" "}: You may receive the personal data you provided to us in a structured,
                  machine-readable format, and ask us to transmit it directly to another
                  controller where technically feasible.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">Right to object</strong>: You
                  may object to processing based on legitimate interests or direct marketing. We
                  will cease processing unless we can demonstrate compelling legitimate grounds
                  that override your interests, rights, and freedoms.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">
                    Rights related to automated decision-making
                  </strong>{" "}: You have the right not to be subject to a decision based solely on automated
                  processing (including profiling) that produces legal or similarly significant
                  effects, unless you have given explicit consent or it is necessary for a
                  contract.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">
                    Right to lodge a complaint
                  </strong>{" "}: You may complain to a supervisory authority. In the UK, contact the
                  Information Commissioner&apos;s Office at{" "}
                  <a
                    href="https://ico.org.uk"
                    className="underline text-[var(--accent-text)]"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ico.org.uk
                  </a>
                  . In the EU, contact your local Data Protection Authority.
                </li>
              </ul>
            </section>

            {/* 7a (renumbered). California & US State Privacy Rights */}
            <section id="us-state-rights">
              <h2
                className="font-semibold text-[var(--text-primary)] mb-3"
                style={{ fontSize: "var(--fs-lg)" }}
              >
                7a. Your Rights: California &amp; US State Privacy Laws
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-4">
                California residents have rights under the California Consumer Privacy Act
                (CCPA) as amended by the California Privacy Rights Act (CPRA). Residents of
                Colorado, Connecticut, Texas, Virginia, and other states with comprehensive
                privacy laws have similar rights under their respective statutes.
              </p>
              <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
                <li>
                  <strong className="text-[var(--text-primary)]">Right to know</strong>: You
                  may request disclosure of the categories and specific pieces of personal
                  information we have collected about you, the categories of sources, the
                  purposes for collection, and categories of third parties with whom we share it.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">Right to delete</strong>: You
                  may request deletion of personal information we have collected, subject to
                  limited exceptions (e.g. completing a transaction, legal compliance, security).
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">Right to correct</strong>: You
                  may request correction of inaccurate personal information we maintain about
                  you.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">
                    Right to opt out of sale or sharing
                  </strong>{" "}: We do not sell personal information. If this changes, you will be able to opt
                  out via the &ldquo;Do Not Sell or Share My Personal Information&rdquo; link in
                  the footer. We honour the Global Privacy Control browser signal as a universal
                  opt-out from sale or cross-context behavioural advertising.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">
                    Right to limit use of sensitive personal information
                  </strong>{" "}: You may direct us to use sensitive personal information only to the extent
                  necessary to provide requested services.
                </li>
                <li>
                  <strong className="text-[var(--text-primary)]">Non-discrimination</strong>: We will not discriminate against you for exercising any of these rights by
                  denying services, charging different prices, or providing a lower quality of
                  service.
                </li>
              </ul>
              <p className="mt-4 text-sm text-[var(--text-secondary)] leading-relaxed">
                To submit a verifiable consumer request, contact{" "}
                <a
                  href={`mailto:${SITE.contact.privacy}`}
                  className="underline text-[var(--accent-text)]"
                >
                  {SITE.contact.privacy}
                </a>
                . CPRA allows us up to 45 days to respond (extendable to 90 days with notice).
              </p>
            </section>

            {/* DNT / GPC */}
            <section id="do-not-track">
              <h2
                className="font-semibold text-[var(--text-primary)] mb-3"
                style={{ fontSize: "var(--fs-lg)" }}
              >
                8. Do Not Track &amp; Global Privacy Control
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed mb-3">
                Some browsers transmit &ldquo;Do Not Track&rdquo; (DNT) signals. There is no
                current industry-wide standard for how websites must respond to DNT. When we
                detect a DNT signal we treat it as a request to disable analytics and
                behavioural-advertising cookies; essential and functional cookies continue to
                operate.
              </p>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                We do honour the{" "}
                <strong className="text-[var(--text-primary)]">
                  Global Privacy Control (GPC)
                </strong>{" "}
                browser signal as a valid opt-out from sale or sharing of personal information,
                as required by California (CPRA), Colorado, Connecticut, and other US states
                with GPC mandates. When a GPC signal is detected on first visit, analytics and
                advertising cookies are not set without separate consent.
              </p>
            </section>

          </div>
        </div>
      </div>
    </SiteShell>
  );
}
