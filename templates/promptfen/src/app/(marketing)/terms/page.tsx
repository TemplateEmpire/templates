/* DEMO_CONTENT — replace company-specific copy via src/lib/site-config.ts */
import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';

export const metadata: Metadata = {
  title: `Terms of Service | ${SITE_CONFIG.productName}`,
  description: `Terms and conditions for using the ${SITE_CONFIG.productName} platform.`,
};

const sections = [
  { id: 'acceptance', label: '1. Acceptance of Terms' },
  { id: 'description', label: '2. Description of Service' },
  { id: 'accounts', label: '3. Accounts' },
  { id: 'acceptable-use', label: '4. Acceptable Use' },
  { id: 'billing', label: '5. Payments' },
  { id: 'ai', label: '6. AI Features' },
  { id: 'ip', label: '7. Intellectual Property' },
  { id: 'termination', label: '8. Termination' },
  { id: 'liability', label: '9. Limitation of Liability' },
  { id: 'changes', label: '10. Changes to Terms' },
  { id: 'contact', label: '11. Contact' },
];

const serviceDescription = SITE_CONFIG.commerce.enabled
  ? `${SITE_CONFIG.productName} provides an application platform with account, dashboard, payment, compliance, and domain workflow features.`
  : `${SITE_CONFIG.productName} provides an application platform with account, dashboard, compliance, and domain workflow features.`;

const paymentTerms = SITE_CONFIG.commerce.enabled
  ? 'Payments, refunds, taxes, and receipts are handled according to the checkout flow configured by the developer before launch.'
  : 'This app does not include subscription billing or paid plans. If you add paid services, replace this section with your pricing, refund, renewal, and tax terms before launch.';

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 sm:px-12 sm:py-24">
      {/* Header */}
      <div className="mb-10">
        <h1 className="font-display text-3xl tracking-tight text-foreground sm:text-4xl">
          Terms of Service
        </h1>
        <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-sm text-muted-foreground">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" /></svg>
          Effective {SITE_CONFIG.legalEffectiveDate}
        </div>
      </div>

      {/* Table of contents */}
      <nav className="mb-10 rounded-lg border border-border bg-muted/30 p-4">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          On this page
        </p>
        <ul className="columns-1 gap-x-8 space-y-1 text-sm sm:columns-2">
          {sections.map((s) => (
            <li key={s.id}>
              <a href={`#${s.id}`} className="text-muted-foreground transition-colors hover:text-foreground">
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {/* Content */}
      <article className="prose prose-zinc dark:prose-invert prose-headings:font-display prose-headings:tracking-tight">
        <h2 id="acceptance">1. Acceptance of Terms</h2>
        <p>
          By accessing or using {SITE_CONFIG.productName} (&ldquo;the Service&rdquo;) you agree
          to be bound by these Terms of Service. If you do not agree, do not use the
          Service.
        </p>

        <h2 id="description">2. Description of Service</h2>
        <p>
          {serviceDescription} We reserve the right to modify, suspend, or discontinue any
          part of the Service at any time.
        </p>

        <h2 id="accounts">3. Accounts</h2>
        <p>
          You are responsible for maintaining the security of your account
          credentials. You must provide accurate information when creating an
          account. You must be at least 16 years old to use the Service.
        </p>

        <h2 id="acceptable-use">4. Acceptable Use</h2>
        <p>You agree not to:</p>
        <ul>
          <li>Use the Service for any unlawful purpose</li>
          <li>Attempt to gain unauthorised access to any part of the Service</li>
          <li>Interfere with or disrupt the Service or its infrastructure</li>
          <li>Upload malicious code, malware, or harmful content</li>
          <li>Resell access to the Service without authorisation</li>
        </ul>

        <h2 id="billing">5. Payments</h2>
        <p>{paymentTerms}</p>

        <h2 id="ai">6. AI Features</h2>
        <p>
          The Service may include AI-assisted drafting, summarisation, and
          analysis features. AI responses can be inaccurate, incomplete, or
          unsuitable for regulated decisions, and users remain responsible for
          reviewing outputs before relying on them. If no provider is set up, the
          Service shows a fixed sample reply that is clearly marked as one.
        </p>
        {/* Before launch, add the AI providers you use, what people may use the
            assistant for, who owns its replies, and any rules for your industry. */}

        <h2 id="ip">7. Intellectual Property</h2>
        <p>
          The Service and its original content, features, and functionality are
          owned by {SITE_CONFIG.companyName} and protected by copyright, trademark, and
          other intellectual property laws.
        </p>

        <h2 id="termination">8. Termination</h2>
        <p>
          We may terminate or suspend your account immediately, without prior
          notice, if you breach these Terms. Upon termination, your right to use
          the Service ceases immediately.
        </p>

        <h2 id="liability">9. Limitation of Liability</h2>
        <p>
          To the maximum extent permitted by law, {SITE_CONFIG.companyName} shall not be
          liable for any indirect, incidental, special, consequential, or punitive damages
          arising from your use of the Service.
        </p>

        <h2 id="changes">10. Changes to Terms</h2>
        <p>
          We reserve the right to modify these terms at any time. We will provide
          notice of material changes via email or an in-app notification at least
          14 days before they take effect.
        </p>

        <h2 id="contact">11. Contact</h2>
        <p>
          Questions about these terms? Contact us at{' '}
          <a href={`mailto:${SITE_CONFIG.contact.legal}`}>{SITE_CONFIG.contact.legal}</a>.
        </p>
      </article>

      {/* Footer note */}
      <div className="mt-12 rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
        For legal questions or concerns, contact{' '}
        <a href={`mailto:${SITE_CONFIG.contact.legal}`} className="underline hover:text-foreground">{SITE_CONFIG.contact.legal}</a>.
        We aim to respond within 5 business days.
      </div>
    </div>
  );
}
