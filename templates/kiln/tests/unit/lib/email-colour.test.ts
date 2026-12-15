// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/logger', () => ({
  logger: { info: vi.fn(), error: vi.fn() },
}));

vi.mock('nodemailer', () => ({
  default: { createTransport: vi.fn() },
}));

const SITE_CONFIG_WITH_OKLCH_ACCENT = {
  productName: 'SaaS Starter',
  contact: {
    support: 'support@example.com',
  },
  legalEntity: {
    companyName: 'Your Company Ltd',
    companyNumber: '00000000',
    placeOfRegistration: 'England and Wales',
    registeredAddress: '1 Example Street, London, EC1A 1AA, United Kingdom',
  },
  theme: {
    accent: 'oklch(0.72 0.16 40)',
  },
};

describe('email colour compatibility', () => {
  afterEach(() => {
    vi.doUnmock('@/lib/site-config');
    vi.resetModules();
  });

  it('uses an email-safe CTA colour when the app accent is OKLCH', async () => {
    vi.resetModules();
    vi.doMock('@/lib/site-config', () => ({
      SITE_CONFIG: SITE_CONFIG_WITH_OKLCH_ACCENT,
    }));

    const { verificationEmail } = await import('@/lib/email');
    const result = verificationEmail('https://example.com/verify?t=v');

    expect(result.html).toContain('Verify email');
    expect(result.html).toContain('display:inline-block;background:#');
    expect(result.html).toContain('color:#ffffff');
    expect(result.html).toContain('background:#');
    expect(result.html).not.toContain('oklch(');
    expect(result.text).toContain('Verify email: https://example.com/verify?t=v');
  });
});
