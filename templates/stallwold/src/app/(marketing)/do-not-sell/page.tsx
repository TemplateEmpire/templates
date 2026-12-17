/* DEMO_CONTENT — replace company-specific copy via src/lib/site-config.ts */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE_CONFIG } from '@/lib/site-config';

export const metadata: Metadata = {
  title: `Do Not Sell or Share My Personal Information | ${SITE_CONFIG.productName}`,
  description: `Exercise your CCPA / CPRA right to opt out of the sale or sharing of your personal information.`,
};

export default function DoNotSellPage() {
  // Page only rendered when the developer ships to the US — region-conditional.
  if (!SITE_CONFIG.regions.us) notFound();

  const ccpa = SITE_CONFIG.compliance.ccpa;

  return (
    <div className="mx-auto max-w-4xl px-6 py-16 sm:px-12 sm:py-24">
      <div className="mb-10">
        <h1 className="font-display text-3xl tracking-tight text-foreground sm:text-4xl">
          Do Not Sell or Share My Personal Information
        </h1>
        <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-sm text-muted-foreground">
          California CCPA / CPRA &middot; Effective {SITE_CONFIG.legalEffectiveDate}
        </div>
      </div>

      <div className="prose prose-base prose-zinc max-w-none dark:prose-invert prose-headings:font-display prose-headings:tracking-tight prose-h2:mt-12 prose-h2:scroll-mt-20">
        <h2 id="overview">1. Overview</h2>
        <p>
          California residents have the right under the California Consumer
          Privacy Act (CCPA), as amended by the California Privacy Rights Act
          (CPRA), to opt out of the &ldquo;sale&rdquo; or &ldquo;sharing&rdquo;
          of their personal information. Analogous rights exist for residents
          of 19 other US states, including Virginia (VCDPA), Colorado (CPA),
          Connecticut (CTDPA), and Texas (TDPSA).
        </p>

        <h2 id="status">2. Our Current Status</h2>
        <p>
          {SITE_CONFIG.legalEntity.companyName} does <strong>not sell</strong>{' '}
          personal information for monetary consideration. We may &ldquo;share&rdquo;
          information with analytics providers and ad networks for cross-context
          behavioural advertising, only when you have explicitly opted in via
          our cookie banner. If you reject the optional cookies, no sharing occurs.
        </p>

        <h2 id="gpc">3. Global Privacy Control</h2>
        <p>
          We honour the <strong>Global Privacy Control</strong> (GPC) browser
          signal as a binding opt-out. If your browser sends{' '}
          <code>Sec-GPC: 1</code> we will:
        </p>
        <ul>
          <li>not initiate any sale or sharing of your personal information;</li>
          <li>not load analytics or marketing scripts;</li>
          <li>not show you the cookie banner.</li>
        </ul>
        <p>
          You don&rsquo;t need to submit a separate opt-out request when GPC is
          enabled, the signal itself is the opt-out.
        </p>

        <h2 id="request">4. Submit an Opt-Out Request</h2>
        <p>
          You can also opt out by emailing{' '}
          <a href={`mailto:${ccpa.requestEmail}`}>{ccpa.requestEmail}</a> from
          the email address associated with your account, or by signing in and
          visiting <strong>Settings → Privacy → Do not sell or share</strong>.
        </p>
        <p>
          We will action verified requests within 15 business days. We do not
          require you to create an account or pay a fee to submit a request,
          and we will not retaliate against you for exercising this right.
        </p>

        <h2 id="authorised">5. Authorised Agents</h2>
        <p>
          You may designate an authorised agent to make a request on your
          behalf. The agent must provide signed permission from you, and we may
          contact you to verify the request.
        </p>

        <h2 id="contact">6. Contact</h2>
        <p>
          Questions? Email{' '}
          <a href={`mailto:${SITE_CONFIG.contact.privacy}`}>
            {SITE_CONFIG.contact.privacy}
          </a>
          .
        </p>
      </div>
    </div>
  );
}
