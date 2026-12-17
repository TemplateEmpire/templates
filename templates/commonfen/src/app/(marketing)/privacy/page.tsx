/* DEMO_CONTENT — replace company-specific copy via src/lib/site-config.ts */
import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';
import { LegalSection, LegalList, LegalLink } from '@/components/legal/legal-section';

export const metadata: Metadata = {
  title: `Privacy Policy | ${SITE_CONFIG.productName}`,
  description: `How ${SITE_CONFIG.companyName} collects, uses, and protects your personal data.`,
};

const sections = [
  { id: 'information', label: '1. Information We Collect' },
  { id: 'use', label: '2. How We Use Your Information' },
  { id: 'sharing', label: '3. Data Sharing' },
  { id: 'retention', label: '4. Data Retention' },
  { id: 'security', label: '5. Security' },
  { id: 'rights', label: '6. Your Rights' },
  { id: 'cookies', label: '7. Cookies' },
  { id: 'changes', label: '8. Changes to This Policy' },
  { id: 'contact', label: '9. Contact' },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-20 sm:px-12 sm:py-28">
      {/* Header */}
      <div className="mb-12">
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
          Policies
        </span>
        <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight text-foreground sm:text-5xl">
          Privacy Policy
        </h1>
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-border/60 bg-muted/40 px-3 py-1.5 text-xs text-muted-foreground">
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
          Effective {SITE_CONFIG.legalEffectiveDate}
        </div>
      </div>

      {/* Table of contents */}
      <nav className="mb-16 rounded-3xl border border-border/60 bg-card p-6">
        <p className="mb-4 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          On this page
        </p>
        <ul className="grid gap-y-2 text-sm sm:grid-cols-2 sm:gap-x-10">
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                className="text-muted-foreground transition-colors hover:text-foreground"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Sections */}
      <div className="space-y-10">
        <LegalSection id="information" number={1} title="Information We Collect">
          <p>
            When you create an account we collect your name, email address,
            and hashed password. If you sign in via a third-party provider
            (Google, GitHub) we receive your public profile information from
            that provider.
          </p>
          <p>
            We automatically collect usage data such as pages visited,
            features used, browser type, and IP address for analytics and
            security purposes.
          </p>
        </LegalSection>

        <LegalSection id="use" number={2} title="How We Use Your Information">
          <LegalList>
            <li>To provide, maintain, and improve our services</li>
            <li>To respond to support requests and communicate updates</li>
            <li>To detect and prevent fraud, abuse, or security incidents</li>
            <li>To comply with legal obligations</li>
          </LegalList>
        </LegalSection>

        <LegalSection id="sharing" number={3} title="Data Sharing">
          <p>
            We do not sell your personal data. We share data only with service
            providers who help us operate the platform (e.g. email delivery,
            hosting, analytics, and moderation tooling) and only to the extent
            necessary.
          </p>
        </LegalSection>

        <LegalSection id="retention" number={4} title="Data Retention">
          <p>
            We retain your account data for as long as your account is active.
            When you delete your account we remove your personal data within
            30 days, except where retention is required by law.
          </p>
        </LegalSection>

        <LegalSection id="security" number={5} title="Security">
          <p>
            We use industry-standard security measures including encryption
            in transit (TLS), encryption at rest, httpOnly cookies, and
            bcrypt password hashing. We conduct regular security reviews and
            dependency audits.
          </p>
        </LegalSection>

        <LegalSection id="rights" number={6} title="Your Rights">
          <p>
            Under UK GDPR, EU GDPR, and equivalent state laws (CCPA / CPRA in
            California; analogous rights in 19 other US states), you have the
            following rights regarding your personal data. You can exercise any
            of these by contacting us at the privacy address below or by using
            the in-app tools at <strong>Settings &rarr; Privacy</strong>.
          </p>
          <LegalList>
            <li><strong>Right of access</strong>: request a copy of the personal data we hold about you. Use the &ldquo;Download my data&rdquo; button in Settings, or submit a request to receive a machine-readable export within 30 days.</li>
            <li><strong>Right to rectification</strong>: correct inaccurate or incomplete personal data. Most fields can be updated directly in your profile.</li>
            <li><strong>Right to erasure</strong> (&ldquo;right to be forgotten&rdquo;): request deletion of your account and associated data. We honour deletion within 30 days; certain records (audit logs, financial records) may be retained where required by law.</li>
            <li><strong>Right to restrict processing</strong>: ask us to stop using your data while a complaint or rectification request is being resolved.</li>
            <li><strong>Right to data portability</strong>: receive your data in a structured, machine-readable JSON format you can transfer to another service.</li>
            <li><strong>Right to object</strong>: object to processing based on legitimate interests, including direct marketing. We will stop the objected-to processing immediately.</li>
            <li><strong>Rights related to automated decision-making</strong>: request human review of any decision made solely by automated processing that has a legal or similarly significant effect on you.</li>
          </LegalList>
          <p>
            We do not charge a fee for subject-rights requests. We will confirm
            receipt within 7 days and complete the request within 30 days
            (extendable to 90 days for complex requests, with notice).
          </p>
        </LegalSection>

        <LegalSection id="cookies" number={7} title="Cookies">
          <p>
            We use essential cookies for authentication and session management.
            We use analytics cookies only with your consent (recorded via the
            cookie banner). You can manage your cookie preferences at any time.
          </p>
          <p>
            We honour the <strong>Global Privacy Control</strong> (GPC) browser
            signal and the &ldquo;Do Not Track&rdquo; (DNT) header. If your
            browser sends either signal, non-essential cookies will not be set
            and the consent banner will not appear. This is required by
            California CCPA / CPRA and 19 other US state privacy laws.
          </p>
        </LegalSection>

        <LegalSection id="changes" number={8} title="Changes to This Policy">
          <p>
            We may update this policy from time to time. We will notify you of
            material changes via email or an in-app notice before they take
            effect.
          </p>
        </LegalSection>

        <LegalSection id="contact" number={9} title="Contact">
          <p>
            If you have questions about this privacy policy, please contact us
            at{' '}
            <LegalLink href={`mailto:${SITE_CONFIG.contact.privacy}`}>
              {SITE_CONFIG.contact.privacy}
            </LegalLink>
            .
          </p>
        </LegalSection>
      </div>

      {/* Footer callout — matches CTA banner warmth */}
      <div className="relative mt-20 overflow-hidden rounded-3xl border border-border/60 bg-card p-8 text-center">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              'radial-gradient(ellipse 100% 80% at 50% 100%, var(--color-accent), transparent 65%)',
            opacity: 0.06,
          }}
        />
        <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.18em] text-muted-foreground">
          Privacy contact
        </p>
        <p className="text-base text-foreground">
          Concerns about how your data is handled? Reach out to{' '}
          <LegalLink href={`mailto:${SITE_CONFIG.contact.privacy}`}>
            {SITE_CONFIG.contact.privacy}
          </LegalLink>
          . We aim to respond within 5 business days.
        </p>
      </div>
    </div>
  );
}
