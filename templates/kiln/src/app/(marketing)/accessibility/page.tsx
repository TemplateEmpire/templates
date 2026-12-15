/* DEMO_CONTENT */
/* Replace company-specific copy via src/lib/site-config.ts. */
import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';

export const metadata: Metadata = {
  title: `Accessibility Statement | ${SITE_CONFIG.productName}`,
  description: `${SITE_CONFIG.legalEntity.companyName}'s commitment to accessible design and WCAG 2.2 AA conformance.`,
};

export default function AccessibilityPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 sm:px-12 sm:py-24">
      <div className="mb-10">
        <h1 className="font-display text-3xl tracking-tight text-foreground sm:text-4xl">
          Accessibility Statement
        </h1>
        <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-sm text-muted-foreground">
          Effective {SITE_CONFIG.legalEffectiveDate}
        </div>
      </div>

      <div className="legal-prose">
        <h2 id="commitment">1. Our Commitment</h2>
        <p>
          {SITE_CONFIG.legalEntity.companyName} is committed to making {SITE_CONFIG.productName}{' '}
          accessible to everyone, including people with disabilities. We aim to conform to the{' '}
          <a href="https://www.w3.org/TR/WCAG22/" rel="noopener noreferrer">
            Web Content Accessibility Guidelines (WCAG) 2.2 at Level AA
          </a>
          . We review the product against current UK, EU, and US accessibility guidance that may
          apply to our service.
        </p>

        <h2 id="conformance">2. Conformance Status</h2>
        <p>
          {SITE_CONFIG.productName} is partially conformant with WCAG 2.2 Level AA. Partial
          conformance means that some parts of the content do not yet fully conform. We are working
          to remediate the known gaps listed below.
        </p>

        <h2 id="features">3. Accessibility Features We Ship</h2>
        <ul>
          <li>
            Keyboard navigation across core app controls with Tab and Enter / Space support where
            the component is keyboard-operable.
          </li>
          <li>
            Visible focus indicators on all interactive elements (a 2&nbsp;px ring at minimum).
          </li>
          <li>Semantic HTML: landmarks, headings in order, lists, and labelled form controls.</li>
          <li>
            Form patterns with explicit <code>label</code> associations and inline error areas that
            developers can extend for their final validation needs.
          </li>
          <li>
            Tokenised light and dark themes intended to support WCAG 2.2 AA contrast targets once
            developer content and brand edits are applied.
          </li>
          <li>
            Respect for <code>prefers-reduced-motion</code>: animations are reduced or removed when
            the OS-level preference is set.
          </li>
          <li>Resizable text to 200% without loss of content or function.</li>
        </ul>

        <h2 id="known">4. Known Limitations</h2>
        <p>We&rsquo;re aware of the following gaps and are tracking them for remediation:</p>
        <ul>
          <li>Some chart visualisations do not yet have a tabular data alternative.</li>
        </ul>

        <h2 id="feedback">5. Feedback &amp; Contact</h2>
        <p>
          If you encounter an accessibility barrier, please tell us. We aim to review accessibility
          feedback promptly and prioritise confirmed barriers.
        </p>
        <ul>
          <li>
            Email:{' '}
            <a href={`mailto:${SITE_CONFIG.contact.support}`}>{SITE_CONFIG.contact.support}</a>
          </li>
          <li>Address: {SITE_CONFIG.legalEntity.registeredAddress}</li>
        </ul>

        <h2 id="enforcement">6. Enforcement</h2>
        <p>
          UK users: if you&rsquo;re unhappy with our response, contact the{' '}
          <a href="https://www.equalityhumanrights.com/" rel="noopener noreferrer">
            Equality and Human Rights Commission (EHRC)
          </a>
          .
        </p>
        <p>
          EU users: contact your member-state&rsquo;s accessibility supervisory body designated
          under the EU Accessibility Act.
        </p>
        <p>
          US users: accessibility guidance is available from the{' '}
          <a href="https://www.ada.gov/" rel="noopener noreferrer">
            US Department of Justice ADA information service
          </a>
          .
        </p>
      </div>
    </div>
  );
}
