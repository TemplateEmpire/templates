/* DEMO_CONTENT — This file contains fictional placeholder content.
   Replace all names, quotes, metrics, claims, and brand references before production use. */
import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    `${SITE_CONFIG.name} Privacy Policy: how we collect, use, and protect your health information.`,
};

const LAST_UPDATED = "March 1, 2026";

export default function PrivacyPage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main id="main-content" className="flex-1">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8 sm:py-24">
          <div className="mb-10 border-b border-border pb-8">
            <h1 className="mb-2 text-3xl font-bold text-foreground">Privacy Policy</h1>
            <p className="text-sm text-muted-foreground">
              Last updated: {LAST_UPDATED}
            </p>
          </div>

          <div className="space-y-10 text-sm leading-7 text-foreground/90">
            {/* ── 1. Introduction ────────────────────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                1. Introduction
              </h2>
              <p>
                {SITE_CONFIG.legal.companyFull} (&ldquo;{SITE_CONFIG.name},&rdquo; &ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;)
                is committed to protecting the privacy and security of your information.
                This Privacy Policy describes how we collect, use, disclose, and safeguard
                information when you use our telehealth and clinical portal platform
                (&ldquo;Services&rdquo;).
              </p>
              <p className="mt-3">
                {SITE_CONFIG.name} operates as a covered entity and/or business associate under the
                Health Insurance Portability and Accountability Act of 1996 (HIPAA) and
                its implementing regulations. This Policy should be read in conjunction
                with our HIPAA Notice of Privacy Practices, which governs how we handle
                Protected Health Information (PHI).
              </p>
            </section>

            {/* ── 2. Information We Collect ──────────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                2. Information We Collect
              </h2>
              <p className="mb-3">
                We collect several categories of information in connection with your use
                of our Services:
              </p>
              <ul className="space-y-2 pl-5 list-disc text-foreground/80">
                <li>
                  <strong>Account information:</strong> name, email address, professional
                  credentials, and authentication credentials.
                </li>
                <li>
                  <strong>Protected Health Information (PHI):</strong> health records,
                  visit notes, lab results, medications, diagnoses, and other clinical
                  data you or your care team enter into the platform.
                </li>
                <li>
                  <strong>Usage data:</strong> log files, IP addresses, browser type,
                  pages visited, and session duration for security and performance
                  monitoring.
                </li>
                <li>
                  <strong>Device information:</strong> operating system, device identifiers,
                  and network information to support mobile applications.
                </li>
                <li>
                  <strong>Payment information:</strong> billing details processed by our
                  PCI-DSS compliant payment processor; {SITE_CONFIG.name} does not store full
                  payment card numbers.
                </li>
              </ul>
            </section>

            {/* ── 3. How We Use Your Information ────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                3. How We Use Your Information
              </h2>
              <p className="mb-3">
                We use the information we collect for the following purposes:
              </p>
              <ul className="space-y-2 pl-5 list-disc text-foreground/80">
                <li>To provide, operate, and improve the Services</li>
                <li>
                  To facilitate clinical care coordination between providers and patients
                </li>
                <li>
                  To send transactional communications (appointment reminders, result
                  notifications, secure messages)
                </li>
                <li>To comply with legal and regulatory obligations</li>
                <li>
                  To detect and prevent fraud, unauthorized access, and security incidents
                </li>
                <li>To generate de-identified analytics for platform improvement</li>
              </ul>
              <p className="mt-3">
                We do not sell, rent, or trade your personal information or PHI to third
                parties for marketing purposes.
              </p>
            </section>

            {/* ── 4. HIPAA Compliance ────────────────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                4. HIPAA Compliance
              </h2>
              <p className="mb-3">
                {SITE_CONFIG.name} is designed and operated in accordance with HIPAA&apos;s Privacy
                Rule (45 CFR Part 164) and Security Rule. As a business associate to
                covered healthcare entities, we execute a Business Associate Agreement
                (BAA) with each customer organization prior to processing PHI.
              </p>
              <p className="mb-3">
                Our HIPAA compliance program includes:
              </p>
              <ul className="space-y-2 pl-5 list-disc text-foreground/80">
                <li>Annual HIPAA risk assessments by qualified third parties</li>
                <li>AES-256 encryption for all PHI at rest and in transit</li>
                <li>Role-based access controls limiting PHI access to authorized users</li>
                <li>Comprehensive audit logging with 7-year retention</li>
                <li>Workforce training on HIPAA Privacy and Security Rules</li>
                <li>Breach notification procedures meeting the HITECH Act requirements</li>
              </ul>
            </section>

            {/* ── 5. Data Security ───────────────────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                5. Data Security
              </h2>
              <p>
                We implement administrative, physical, and technical safeguards designed
                to protect your information from unauthorized access, disclosure,
                alteration, or destruction. Our infrastructure is hosted with an
                enterprise-grade cloud provider across US, EU, and APAC regions and is
                designed to support continuous monitoring aligned to SOC 2 Type II.
              </p>
              <p className="mt-3">
                While we employ industry-leading security measures, no system is
                completely immune to risk. We encourage users to maintain strong,
                unique passwords and to enable multi-factor authentication on their
                {SITE_CONFIG.name} accounts.
              </p>
            </section>

            {/* ── 6. Your Rights ─────────────────────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                6. Your Rights
              </h2>
              <p className="mb-3">
                Depending on your jurisdiction and role, you may have the following
                rights regarding your information:
              </p>
              <p className="mb-3">
                You have the right to access your personal data, the right to rectify
                or correct inaccurate data, the right to restrict certain processing,
                the right to data portability, the right to object to processing, and
                the right to lodge a complaint with a supervisory authority.
              </p>
              <ul className="space-y-2 pl-5 list-disc text-foreground/80">
                <li>
                  <strong>Access (Art. 15 GDPR):</strong> request a copy of the personal
                  information we hold about you
                </li>
                <li>
                  <strong>Correction (Art. 16 GDPR):</strong> request correction of
                  inaccurate data
                </li>
                <li>
                  <strong>Deletion (Art. 17 GDPR / &ldquo;right to be forgotten&rdquo;):</strong>{" "}
                  request deletion of your account and associated non-PHI data (PHI deletion
                  is governed by your covered entity&apos;s policies and applicable law)
                </li>
                <li>
                  <strong>Data portability (Art. 20 GDPR):</strong> receive your data in a
                  structured, machine-readable format via our FHIR API
                </li>
                <li>
                  <strong>Restriction of processing (Art. 18 GDPR):</strong> request
                  restrictions on certain processing activities
                </li>
                <li>
                  <strong>Object to processing (Art. 21 GDPR):</strong> object to processing
                  based on our legitimate interests, including profiling for direct marketing
                </li>
                <li>
                  <strong>No automated decision-making (Art. 22 GDPR):</strong> you have the
                  right not to be subject to a decision based solely on automated processing
                  (including profiling) that produces legal or similarly significant effects
                </li>
                <li>
                  <strong>Withdraw consent (Art. 7(3) GDPR):</strong> where processing is
                  based on your consent, you may withdraw consent at any time without
                  affecting the lawfulness of processing prior to withdrawal
                </li>
              </ul>

              {/* California / US state privacy rights */}
              {SITE_CONFIG.regions.us && (
                <>
                  <h3 className="mt-5 mb-2 text-base font-semibold text-foreground">
                    California and US State Privacy Rights
                  </h3>
                  <p className="mb-3">
                    Residents of California (CCPA/CPRA), Colorado (CPA), Connecticut (CTDPA),
                    Virginia (VCDPA), and other US states with comprehensive privacy laws have
                    the following additional rights:
                  </p>
                  <ul className="space-y-2 pl-5 list-disc text-foreground/80">
                    <li>
                      <strong>Know:</strong> the categories and specific pieces of personal
                      information we collect, use, disclose, and sell (we do not sell personal
                      information)
                    </li>
                    <li>
                      <strong>Delete:</strong> request deletion of personal information we have
                      collected from you, subject to certain exceptions
                    </li>
                    <li>
                      <strong>Correct:</strong> request correction of inaccurate personal
                      information
                    </li>
                    <li>
                      <strong>Opt out of sale or sharing:</strong> we do not sell or share
                      personal information for cross-context behavioural advertising; no action
                      is required
                    </li>
                    <li>
                      <strong>Limit use of sensitive personal information:</strong> health data
                      constitutes sensitive personal information under CPRA; we use it solely
                      to provide the service and do not use it for inferring characteristics
                      about you
                    </li>
                    <li>
                      <strong>Non-discrimination:</strong> we will not discriminate against
                      you for exercising your privacy rights
                    </li>
                  </ul>
                </>
              )}

              {/* GPC / DNT disclosure */}
              <h3 className="mt-5 mb-2 text-base font-semibold text-foreground">
                Global Privacy Control (GPC) and Do Not Track (DNT)
              </h3>
              <p>
                We honour the{" "}
                <a
                  href="https://globalprivacycontrol.org/"
                  className="text-primary underline"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Global Privacy Control
                </a>{" "}
                (GPC) browser signal. When detected, we treat it as an opt-out from
                the sale and sharing of personal information as required by California,
                Colorado, Connecticut, and other US state privacy laws. The kit ships
                no analytics by default; when analytics are enabled, the{" "}
                <code className="text-xs bg-muted px-1 rounded">CookieConsent</code> component
                reads the GPC signal before setting any non-essential cookie.
              </p>
              <p className="mt-2">
                We do not currently respond to Do Not Track (DNT) signals because there
                is no universal standard for what &ldquo;tracking&rdquo; means in that context.
                GPC is the legally recognised signal under applicable US state law.
              </p>

              <p className="mt-3">
                To exercise any of these rights, contact us at{" "}
                <a
                  href={`mailto:${SITE_CONFIG.email.privacy}`}
                  className="text-primary underline"
                >
                  {SITE_CONFIG.email.privacy}
                </a>
                .
              </p>
            </section>

            {/* ── 7. Contact Us ──────────────────────────────────────── */}
            <section>
              <h2 className="mb-3 text-lg font-bold text-foreground">
                7. Contact Us
              </h2>
              <p>
                If you have questions, concerns, or requests regarding this Privacy Policy
                or our privacy practices, please contact our Privacy Officer:
              </p>
              <address className="mt-3 not-italic space-y-1 text-foreground/80">
                <div>Privacy Officer, {SITE_CONFIG.legal.companyFull}</div>
                <div>
                  Email:{" "}
                  <a
                    href={`mailto:${SITE_CONFIG.email.privacy}`}
                    className="text-primary underline"
                  >
                    {SITE_CONFIG.email.privacy}
                  </a>
                </div>
                <div>
                  Security:{" "}
                  <a
                    href={`mailto:${SITE_CONFIG.email.security}`}
                    className="text-primary underline"
                  >
                    {SITE_CONFIG.email.security}
                  </a>
                </div>
              </address>
            </section>
          </div>
        </div>
      </main>

      <SiteFooter />
    </div>
  );
}
