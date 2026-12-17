/* DEMO_CONTENT — replace company-specific copy via src/lib/site-config.ts */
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

      <div className="prose prose-base prose-zinc max-w-none dark:prose-invert prose-headings:font-display prose-headings:tracking-tight prose-h2:mt-12 prose-h2:scroll-mt-20">
        <h2 id="commitment">1. Our Commitment</h2>
        <p>
          {SITE_CONFIG.legalEntity.companyName} is committed to making{' '}
          {SITE_CONFIG.productName} accessible to everyone, including people
          with disabilities. We aim to conform to the{' '}
          <a href="https://www.w3.org/TR/WCAG22/" rel="noopener noreferrer">
            Web Content Accessibility Guidelines (WCAG) 2.2 at Level AA
          </a>
          , which is the standard required by the EU Accessibility Act 2025,
          the UK Equality Act 2010, and the US ADA Title III as interpreted by
          the DOJ April 2026 rule.
        </p>

        <h2 id="conformance">2. Conformance Status</h2>
        <p>
          {SITE_CONFIG.productName} is{' '}
          <strong>partially conformant</strong> with WCAG 2.2 Level AA. Partial
          conformance means that some parts of the content do not yet fully
          conform. We&rsquo;re working to remediate the known gaps listed below.
        </p>

        <h2 id="features">3. Accessibility Features We Ship</h2>
        <ul>
          <li>Keyboard navigation across the whole app. Every interactive control is reachable with Tab and operable with Enter / Space.</li>
          <li>Visible focus indicators on all interactive elements (a 2&nbsp;px ring at minimum).</li>
          <li>Semantic HTML: landmarks, headings in order, lists, and labelled form controls.</li>
          <li>Screen-reader-tested forms with explicit <code>label</code> associations and inline error messages announced via <code>aria-live</code>.</li>
          <li>Colour contrast meeting WCAG 2.2 AA (4.5:1 for body text, 3:1 for large text and UI components) in both light and dark themes.</li>
          <li>Respect for <code>prefers-reduced-motion</code>: animations are reduced or removed when the OS-level preference is set.</li>
          <li>Resizable text to 200% without loss of content or function.</li>
        </ul>

        <h2 id="known">4. Known Limitations</h2>
        <p>
          We&rsquo;re aware of the following gaps and are tracking them for
          remediation:
        </p>
        <ul>
          <li>Some chart visualisations do not yet have a tabular data alternative.</li>
          <li>Drag-and-drop interactions in some surfaces do not yet have a keyboard equivalent.</li>
        </ul>

        <h2 id="feedback">5. Feedback &amp; Contact</h2>
        <p>
          If you encounter an accessibility barrier, please tell us. We aim to
          respond to accessibility feedback within 5 business days.
        </p>
        <ul>
          <li>Email: <a href={`mailto:${SITE_CONFIG.contact.support}`}>{SITE_CONFIG.contact.support}</a></li>
          <li>Address: {SITE_CONFIG.legalEntity.registeredAddress}</li>
        </ul>

        <h2 id="enforcement">6. Enforcement</h2>
        <p>
          UK users: if you&rsquo;re unhappy with our response, contact the{' '}
          <a href="https://www.equalityhumanrights.com/" rel="noopener noreferrer">
            Equality and Human Rights Commission (EHRC)
          </a>.
        </p>
        <p>
          EU users: contact your member-state&rsquo;s accessibility supervisory
          body designated under the EU Accessibility Act.
        </p>
        <p>
          US users: file a complaint with the{' '}
          <a href="https://www.ada.gov/" rel="noopener noreferrer">
            US Department of Justice ADA Title III complaint line
          </a>.
        </p>
      </div>
    </div>
  );
}
