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
  inviteEmail,
  accountSuspensionEmail,
  accountReactivationEmail,
  roleChangedEmail,
  verificationEmail,
  magicLinkEmail,
} from '@/lib/email';
import { SITE_CONFIG } from '@/lib/site-config';

/**
 * Phase 4 B8 — email template smoke + branding tests.
 *
 * These tests are deliberately format-agnostic: they verify the dynamic
 * data shows up in both html and text outputs, that every template includes
 * the legal-entity company name in the footer, and that XSS-prone inputs
 * are escaped. We do NOT pin specific HTML structure — developers may rebrand
 * the layout helper, and that should not break tests.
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
      expect(result.html).toContain(SITE_CONFIG.legalEntity.companyName);
    });
  });

  describe('inviteEmail', () => {
    it('renders the inviter and role and escapes adversarial input', () => {
      const result = inviteEmail(
        'https://example.com/magic?t=xyz',
        'Mallory <script>',
        'Admin & Friends',
      );
      expect(result.subject).toContain(SITE_CONFIG.productName);
      expect(result.html).toContain('https://example.com/magic?t=xyz');
      // HTML escaped; raw script tag must not survive
      expect(result.html).not.toContain('<script>');
      expect(result.html).toContain('Mallory');
      expect(result.html).toContain('Admin &amp; Friends');
      // Text fallback keeps the literal characters (no HTML to escape)
      expect(result.text).toContain('Mallory <script>');
      expect(result.text).toContain('Admin & Friends');
    });
  });

  describe('accountSuspensionEmail', () => {
    it('explains suspension and cites the support contact', () => {
      const result = accountSuspensionEmail('Alex Kim');
      expect(result.subject.toLowerCase()).toContain('suspended');
      expect(result.html).toContain('Alex Kim');
      expect(result.html).toContain('suspended');
      expect(result.html).toContain(SITE_CONFIG.contact.support);
      expect(result.text).toContain('Alex Kim');
      expect(result.text).toContain(SITE_CONFIG.contact.support);
      expect(result.html).toContain(SITE_CONFIG.legalEntity.companyName);
    });
  });

  describe('accountReactivationEmail', () => {
    it('confirms reactivation and links to the login URL', () => {
      const result = accountReactivationEmail(
        'Sam Patel',
        'https://example.com/login',
      );
      expect(result.subject.toLowerCase()).toContain('active');
      expect(result.html).toContain('Sam Patel');
      expect(result.html).toContain('https://example.com/login');
      expect(result.text).toContain('https://example.com/login');
    });
  });

  describe('roleChangedEmail', () => {
    it('shows the from -> to role transition', () => {
      const result = roleChangedEmail('Jordan Lee', 'Viewer', 'Editor');
      expect(result.subject.toLowerCase()).toContain('role');
      expect(result.html).toContain('Jordan Lee');
      expect(result.html).toContain('Viewer');
      expect(result.html).toContain('Editor');
      expect(result.text).toContain('Viewer');
      expect(result.text).toContain('Editor');
    });
  });

  describe('verification + magic-link upgrades', () => {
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
  });
});
