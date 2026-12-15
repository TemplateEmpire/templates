/* DEMO_CONTENT */
/* Replace company-specific copy via src/lib/site-config.ts. */
import type { Metadata } from 'next';
import { SITE_CONFIG } from '@/lib/site-config';
import { CookieSettingsButton } from '@/components/ui/cookie-settings-button';

export const metadata: Metadata = {
  title: `Cookie Policy | ${SITE_CONFIG.productName}`,
  description: `How ${SITE_CONFIG.legalEntity.companyName} uses cookies and similar technologies.`,
};

export default function CookiePolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-16 sm:px-12 sm:py-24">
      <div className="mb-10">
        <h1 className="font-display text-3xl tracking-tight text-foreground sm:text-4xl">
          Cookie Policy
        </h1>
        <div className="mt-3 inline-flex items-center gap-2 rounded-lg border border-border bg-muted/50 px-3 py-1.5 text-sm text-muted-foreground">
          Effective {SITE_CONFIG.legalEffectiveDate}
        </div>
      </div>

      <div className="prose prose-base prose-zinc max-w-none dark:prose-invert prose-headings:font-display prose-headings:tracking-tight prose-h2:mt-12 prose-h2:scroll-mt-20">
        <h2 id="what">1. What Are Cookies?</h2>
        <p>
          Cookies are small text files placed on your device when you visit a website. We use
          cookies and similar technologies (localStorage, sessionStorage) to make{' '}
          {SITE_CONFIG.productName} work and to understand how it&rsquo;s used.
        </p>

        <h2 id="categories">2. Categories of Cookies We Use</h2>
        <h3>Essential cookies (always on)</h3>
        <p>
          Required for the site to function. These store your authentication session, your CSRF
          token, your theme preference, and your consent-banner choice itself. We cannot honour an
          opt-out for these without breaking the site.
        </p>
        <ul>
          <li>
            <code>refreshToken</code> -- your sign-in session (httpOnly, 7&nbsp;days).
          </li>
          <li>
            <code>consent</code> -- your cookie-banner choice (httpOnly, 12&nbsp;months).
          </li>
          <li>
            <code>cookie-consent-v1</code> -- same choice mirrored to localStorage so the banner
            doesn&rsquo;t reappear.
          </li>
        </ul>
        <h3>Analytics cookies (optional, off by default)</h3>
        <p>
          Help us understand which pages are used and where users get stuck. Only set if you click{' '}
          <strong>Accept all</strong> in the banner. You can change your mind at any time via{' '}
          <strong>Settings &rarr; Privacy</strong>
          or by clearing your browser&rsquo;s cookies.
        </p>
        <h3>Marketing cookies (optional, off by default)</h3>
        <p>
          Used by ad networks if we run paid acquisition campaigns. Same opt-in rules as analytics.
        </p>

        <h2 id="gpc">3. Global Privacy Control</h2>
        <p>
          We honour the <strong>Global Privacy Control</strong> (GPC) browser signal. If your
          browser sends <code>Sec-GPC: 1</code>, we will:
        </p>
        <ul>
          <li>not set any analytics or marketing cookies, regardless of any prior choice;</li>
          <li>not show you the cookie banner;</li>
          <li>
            treat the GPC signal as a sale/share or targeted-advertising opt-out where applicable
            privacy law recognises that signal.
          </li>
        </ul>

        <h2 id="manage">4. How to Manage Cookies</h2>
        <p>
          You can change your consent at any time by visiting{' '}
          <strong>Settings &rarr; Privacy</strong> when signed in and using the privacy-preferences
          controls.
        </p>
        <p>
          Public visitors can reopen the cookie banner without signing in using the control below.
        </p>
        <p>
          <CookieSettingsButton className="inline-flex h-10 items-center rounded-md border border-border px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted" />
        </p>
        <p>
          You can also block all cookies in your browser settings -- note that this will sign you
          out and prevent you from signing back in.
        </p>

        <h2 id="changes">5. Changes to This Policy</h2>
        <p>
          We&rsquo;ll update this page if we add, remove, or change a cookie category. Material
          changes will be flagged in-app before they take effect.
        </p>

        <h2 id="contact">6. Contact</h2>
        <p>
          Questions about cookies? Email{' '}
          <a href={`mailto:${SITE_CONFIG.contact.privacy}`}>{SITE_CONFIG.contact.privacy}</a>.
        </p>
      </div>
    </div>
  );
}
