/* DEMO_CONTENT — replace company-specific copy via src/lib/site-config.ts */
import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';

export const metadata: Metadata = {
  title: `Privacy Policy | ${SITE_CONFIG.productName}`,
  description: `How ${SITE_CONFIG.companyName} collects, uses, and protects your personal data.`,
};

const sections = [
  { id: 'information', label: '1. Information We Collect' },
  { id: 'use', label: '2. How We Use Your Information' },
  { id: 'sharing', label: '3. Data Sharing' },
  { id: 'ai', label: '4. AI Processing' },
  { id: 'retention', label: '5. Data Retention' },
  { id: 'security', label: '6. Security' },
  { id: 'rights', label: '7. Your Rights' },
  { id: 'cookies', label: '8. Cookies' },
  { id: 'changes', label: '9. Changes to This Policy' },
  { id: 'contact', label: '10. Contact' },
];

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 sm:px-12 sm:py-24">
      {/* Header */}
      <div className="mb-10">
        <h1 className="font-display text-3xl tracking-tight text-foreground sm:text-4xl">
          Privacy Policy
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
        <h2 id="information">1. Information We Collect</h2>
        <p>
          When you create an account we collect your name, email address, and
          hashed password. If you sign in via a third-party provider (Google,
          GitHub) we receive your public profile information from that provider.
        </p>
        <p>
          We automatically collect usage data such as pages visited, features
          used, browser type, and IP address for analytics and security purposes.
        </p>

        <h2 id="use">2. How We Use Your Information</h2>
        <ul>
          <li>To provide, maintain, and improve our services</li>
          {SITE_CONFIG.commerce.enabled && (
            <li>To process transactions and send payment-related communications</li>
          )}
          <li>To respond to support requests and communicate updates</li>
          <li>To detect and prevent fraud, abuse, or security incidents</li>
          <li>To comply with legal obligations</li>
        </ul>

        <h2 id="sharing">3. Data Sharing</h2>
        <p>
          We do not sell your personal data. We share data only with service
          providers who help us operate the platform (e.g., {SITE_CONFIG.commerce.enabled
            ? 'payment processors, email delivery, hosting'
            : 'email delivery and hosting'}) and only to the extent necessary.
        </p>

        <h2 id="ai">4. AI Processing</h2>
        <p>
          This template includes an AI assistant workspace. If you configure
          OpenAI or Anthropic provider keys, prompts, conversation history,
          system instructions, and assistant outputs may be sent to that
          provider so it can generate a response. When no provider key is set,
          the app shows a fixed sample reply instead and sends nothing to a
          provider.
        </p>
        <p>
          We store AI conversations, messages, prompt templates, provider/model
          metadata, token counts, and estimated usage costs so users can manage
          their work and request a data export. Replace this section before
          launch with the providers, retention windows, and data-processing
          terms used by your deployment.
        </p>

        <h2 id="retention">5. Data Retention</h2>
        <p>
          We retain your account data for as long as your account is active. When
          you delete your account we remove your personal data within 30 days,
          except where retention is required by law.
        </p>

        <h2 id="security">6. Security</h2>
        <p>
          We use industry-standard security measures including encryption in
          transit (TLS), encryption at rest, httpOnly cookies, and bcrypt password
          hashing. We conduct regular security reviews and dependency audits.
        </p>

        <h2 id="rights">7. Your Rights</h2>
        <p>
          Under UK GDPR, EU GDPR, and equivalent state laws (CCPA / CPRA in
          California; analogous rights in 19 other US states), you have the
          following rights regarding your personal data. You can exercise any
          of these by contacting us at the privacy address below or by using
          the in-app tools at <strong>Settings &rarr; Privacy</strong>.
        </p>
        <ul>
          <li><strong>Right of access</strong>: request a copy of the personal data we hold about you. Use the &ldquo;Download my data&rdquo; button in Settings, or submit a request to receive a machine-readable export within 30 days.</li>
          <li><strong>Right to rectification</strong>: correct inaccurate or incomplete personal data. Most fields can be updated directly in your profile.</li>
          <li><strong>Right to erasure</strong> (&ldquo;right to be forgotten&rdquo;): request deletion of your account and associated data. We honour deletion within 30 days; certain records (audit logs, financial records) may be retained where required by law.</li>
          <li><strong>Right to restrict processing</strong>: ask us to stop using your data while a complaint or rectification request is being resolved.</li>
          <li><strong>Right to data portability</strong>: receive your data in a structured, machine-readable JSON format you can transfer to another service.</li>
          <li><strong>Right to object</strong>: object to processing based on legitimate interests, including direct marketing. We will stop the objected-to processing immediately.</li>
          <li><strong>Rights related to automated decision-making</strong>: request human review of any decision made solely by automated processing that has a legal or similarly significant effect on you.</li>
        </ul>
        <p>
          We do not respond to subject-rights requests with a fee. We will
          confirm receipt within 7 days and complete the request within 30 days
          (extendable to 90 days for complex requests, with notice).
        </p>

        <h2 id="cookies">8. Cookies</h2>
        <p>
          We use essential cookies for authentication and session management. We
          use analytics cookies only with your consent (recorded via the cookie
          banner). You can manage your cookie preferences at any time.
        </p>
        <p>
          We honour the <strong>Global Privacy Control</strong> (GPC) browser
          signal and the &ldquo;Do Not Track&rdquo; (DNT) header. If your browser
          sends either signal, non-essential cookies will not be set and the
          consent banner will not appear. This is required by California CCPA /
          CPRA and 19 other US state privacy laws.
        </p>

        <h2 id="changes">9. Changes to This Policy</h2>
        <p>
          We may update this policy from time to time. We will notify you of
          material changes via email or an in-app notice before they take effect.
        </p>

        <h2 id="contact">10. Contact</h2>
        <p>
          If you have questions about this privacy policy, please contact us at{' '}
          <a href={`mailto:${SITE_CONFIG.contact.privacy}`}>{SITE_CONFIG.contact.privacy}</a>.
        </p>
      </article>

      {/* Footer note */}
      <div className="mt-12 rounded-lg border border-border bg-muted/30 px-4 py-3 text-sm text-muted-foreground">
        If you have any concerns about how your data is handled, please reach out
        to <a href={`mailto:${SITE_CONFIG.contact.privacy}`} className="underline hover:text-foreground">{SITE_CONFIG.contact.privacy}</a>.
        We aim to respond within 5 business days.
      </div>
    </div>
  );
}
