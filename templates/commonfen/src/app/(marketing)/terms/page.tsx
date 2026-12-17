/* DEMO_CONTENT — replace company-specific copy via src/lib/site-config.ts */
import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';
import { LegalSection, LegalList, LegalLink } from '@/components/legal/legal-section';

export const metadata: Metadata = {
  title: `Terms of Service | ${SITE_CONFIG.productName}`,
  description: `Terms and conditions for using the ${SITE_CONFIG.productName} platform.`,
};

const sections = [
  { id: 'acceptance', label: '1. Acceptance of Terms' },
  { id: 'description', label: '2. Description of Service' },
  { id: 'accounts', label: '3. Accounts' },
  { id: 'acceptable-use', label: '4. Acceptable Use' },
  { id: 'ip', label: '5. Intellectual Property' },
  { id: 'termination', label: '6. Termination' },
  { id: 'liability', label: '7. Limitation of Liability' },
  { id: 'changes', label: '8. Changes to Terms' },
  { id: 'contact', label: '9. Contact' },
];

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-20 sm:px-12 sm:py-28">
      {/* Header */}
      <div className="mb-12">
        <span className="text-[10px] font-medium uppercase tracking-[0.18em] text-accent">
          Policies
        </span>
        <h1 className="mt-3 font-display text-4xl leading-tight tracking-tight text-foreground sm:text-5xl">
          Terms of Service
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
        <LegalSection id="acceptance" number={1} title="Acceptance of Terms">
          <p>
            By accessing or using {SITE_CONFIG.productName} (&ldquo;the
            Service&rdquo;) you agree to be bound by these Terms of Service.
            If you do not agree, do not use the Service.
          </p>
        </LegalSection>

        <LegalSection id="description" number={2} title="Description of Service">
          <p>
            {SITE_CONFIG.productName} provides a community platform with
            authentication, content posting, social graph, and moderation
            features. We reserve the right to modify, suspend, or discontinue
            any part of the Service at any time.
          </p>
        </LegalSection>

        <LegalSection id="accounts" number={3} title="Accounts">
          <p>
            You are responsible for maintaining the security of your account
            credentials. You must provide accurate information when creating
            an account. You must be at least 16 years old to use the Service.
          </p>
        </LegalSection>

        <LegalSection id="acceptable-use" number={4} title="Acceptable Use">
          <p>You agree not to:</p>
          <LegalList>
            <li>Use the Service for any unlawful purpose</li>
            <li>Attempt to gain unauthorised access to any part of the Service</li>
            <li>Interfere with or disrupt the Service or its infrastructure</li>
            <li>Upload malicious code, malware, or harmful content</li>
            <li>Resell access to the Service without authorisation</li>
          </LegalList>
        </LegalSection>

        <LegalSection id="ip" number={5} title="Intellectual Property">
          <p>
            The Service and its original content, features, and functionality
            are owned by {SITE_CONFIG.companyName} and protected by copyright,
            trademark, and other intellectual property laws.
          </p>
        </LegalSection>

        <LegalSection id="termination" number={6} title="Termination">
          <p>
            We may terminate or suspend your account immediately, without
            prior notice, if you breach these Terms. Upon termination, your
            right to use the Service ceases immediately.
          </p>
        </LegalSection>

        <LegalSection id="liability" number={7} title="Limitation of Liability">
          <p>
            To the maximum extent permitted by law, {SITE_CONFIG.companyName}{' '}
            shall not be liable for any indirect, incidental, special,
            consequential, or punitive damages arising from your use of the
            Service.
          </p>
        </LegalSection>

        <LegalSection id="changes" number={8} title="Changes to Terms">
          <p>
            We reserve the right to modify these terms at any time. We will
            provide notice of material changes via email or an in-app
            notification at least 14 days before they take effect.
          </p>
        </LegalSection>

        <LegalSection id="contact" number={9} title="Contact">
          <p>
            Questions about these terms? Contact us at{' '}
            <LegalLink href={`mailto:${SITE_CONFIG.contact.legal}`}>
              {SITE_CONFIG.contact.legal}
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
          Legal contact
        </p>
        <p className="text-base text-foreground">
          For legal questions or concerns, contact{' '}
          <LegalLink href={`mailto:${SITE_CONFIG.contact.legal}`}>
            {SITE_CONFIG.contact.legal}
          </LegalLink>
          . We aim to respond within 5 business days.
        </p>
      </div>
    </div>
  );
}
