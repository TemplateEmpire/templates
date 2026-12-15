// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/logger', () => ({
  logger: { info: vi.fn(), error: vi.fn() },
}));

vi.mock('nodemailer', () => ({
  default: { createTransport: vi.fn() },
}));

import {
  buildEmailHtml,
  passwordResetEmail,
  verificationEmail,
  magicLinkEmail,
  welcomeEmail,
} from '@/lib/email';
import { billingConfirmationTemplate } from '@/lib/email/templates/billing-confirmation';
import { usageAlertTemplate } from '@/lib/email/templates/usage-alert';
import { SITE_CONFIG } from '@/lib/site-config';

/**
 * the full-stack templates email smoke + branding tests.
 *
 * These stay format-agnostic: dynamic data must appear in both html and text
 * outputs, the shared layout includes legal/support details, and XSS-prone
 * inputs are escaped. The tested templates match the full-stack templates's matrix boundary.
 */
describe('email templates', () => {
  describe('buildEmailHtml', () => {
    it('produces html and text branches with the heading and body', () => {
      const out = buildEmailHtml({
        heading: 'Hello world',
        bodyHtmlParagraphs: ['First paragraph', 'Second paragraph'],
        textParagraphs: ['First paragraph', 'Second paragraph'],
      });

      expect(out.html).toContain('Hello world');
      expect(out.html).toContain('First paragraph');
      expect(out.html).toContain('Second paragraph');
      expect(out.html).toContain(SITE_CONFIG.legalEntity.companyName);
      expect(out.html).toContain(SITE_CONFIG.contact.support);

      expect(out.text).toContain('Hello world');
      expect(out.text).toContain('First paragraph');
      expect(out.text).toContain('Second paragraph');
      expect(out.text).toContain(SITE_CONFIG.legalEntity.companyName);
    });

    it('renders the CTA button when supplied and omits it otherwise', () => {
      const withCta = buildEmailHtml({
        heading: 'h',
        bodyHtmlParagraphs: ['p'],
        textParagraphs: ['p'],
        cta: { label: 'Click here', href: 'https://example.com/x' },
      });
      expect(withCta.html).toContain('Click here');
      expect(withCta.html).toContain('https://example.com/x');
      expect(withCta.text).toContain('https://example.com/x');

      const noCta = buildEmailHtml({
        heading: 'h',
        bodyHtmlParagraphs: ['p'],
        textParagraphs: ['p'],
      });
      expect(noCta.html).not.toContain('Click here');
    });

    it('escapes the CTA href attribute', () => {
      const out = buildEmailHtml({
        heading: 'h',
        bodyHtmlParagraphs: ['p'],
        textParagraphs: ['p'],
        cta: {
          label: 'Open',
          href: 'https://example.com/x?next="><script>alert(1)</script>',
        },
      });

      expect(out.html).not.toContain('href="https://example.com/x?next=">');
      expect(out.html).not.toContain('<script>alert(1)</script>');
      expect(out.html).toContain('&quot;&gt;&lt;script&gt;alert(1)&lt;/script&gt;');
      expect(out.text).toContain('https://example.com/x?next="><script>alert(1)</script>');
    });

    it('escapes XSS-prone characters in the heading', () => {
      const out = buildEmailHtml({
        heading: '<script>alert(1)</script>',
        bodyHtmlParagraphs: ['safe body'],
        textParagraphs: ['safe body'],
      });
      // Heading is escaped — no raw `<script>` tag in the html.
      expect(out.html).not.toContain('<script>alert(1)</script>');
      expect(out.html).toContain('&lt;script&gt;');
    });
  });

  describe('passwordResetEmail', () => {
    it('embeds the reset url in both html and text', () => {
      const result = passwordResetEmail('https://example.com/reset?t=abc');
      expect(result.subject).toContain(SITE_CONFIG.productName);
      expect(result.html).toContain('https://example.com/reset?t=abc');
      expect(result.text).toContain('https://example.com/reset?t=abc');
      expect(result.html).toContain('expires in 15 minutes');
      expect(result.text).toContain('expires in 15 minutes');
      expect(result.html).not.toContain('expires in 30 minutes');
      expect(result.text).not.toContain('expires in 30 minutes');
      expect(result.html).toContain(SITE_CONFIG.legalEntity.companyName);
    });
  });

  describe('the full-stack templates transactional templates', () => {
    it('welcome email avoids invitation and team-collaboration copy', () => {
      const result = welcomeEmail('Alex Kim');

      expect(result.subject).toContain(SITE_CONFIG.productName);
      expect(result.html).toContain('Alex Kim');
      expect(result.html).toContain('Complete your profile');
      expect(result.html).toContain('href="http://localhost:3000/settings"');
      expect(result.html).not.toContain('href="//settings"');
      expect(result.text).toContain('Complete your profile: http://localhost:3000/settings');
      expect(result.html).not.toContain('inviting your team');
      expect(result.html).not.toContain('invitation');
      expect(result.text).not.toContain('inviting your team');
      expect(result.text).not.toContain('invitation');
    });

    it('verification email keeps the verify URL accessible in both branches', () => {
      const result = verificationEmail('https://example.com/verify?t=v');
      expect(result.html).toContain('https://example.com/verify?t=v');
      expect(result.text).toContain('https://example.com/verify?t=v');
    });

    it('magic-link email keeps the login URL accessible in both branches', () => {
      const result = magicLinkEmail('https://example.com/magic?t=m');
      expect(result.html).toContain('https://example.com/magic?t=m');
      expect(result.text).toContain('https://example.com/magic?t=m');
    });

    it('billing confirmation and usage alert templates ship for Stripe subscriptions', () => {
      const billing = billingConfirmationTemplate({
        userName: 'Alex <script>',
        planName: 'Pro & Growth',
        amountFormatted: '$29.00',
        periodStart: '2026-05-01',
        periodEnd: '2026-06-01',
      });
      const usage = usageAlertTemplate({
        userName: 'Alex <script>',
        resourceName: 'API calls & storage',
        currentUsage: 900,
        limit: 1000,
        percentUsed: 90,
      });

      expect(billing.subject).toContain('Invoice paid');
      expect(billing.html).toContain('$29.00');
      expect(billing.html).toContain('Pro &amp; Growth');
      expect(billing.html).not.toContain('Alex <script>');
      expect(billing.text).toContain('Alex <script>');
      expect(billing.text).toContain('Billing period: 2026-05-01 - 2026-06-01.');
      expect(usage.subject).toContain('Usage alert');
      expect(usage.html).toContain('API calls &amp; storage');
      expect(usage.html).not.toContain('Alex <script>');
      expect(usage.text).toContain('Alex <script>');
    });
  });
});
