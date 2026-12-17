import { describe, it, expect } from 'vitest';
import { SITE_CONFIG } from '@/lib/site-config';

describe('SITE_CONFIG: surface flags', () => {
  describe('auth flags', () => {
    it('exposes the four auth surface flags', () => {
      expect(SITE_CONFIG.auth).toBeDefined();
      expect(typeof SITE_CONFIG.auth.allowSelfRegistration).toBe('boolean');
      expect(typeof SITE_CONFIG.auth.allowOAuth).toBe('boolean');
      expect(typeof SITE_CONFIG.auth.allowMagicLink).toBe('boolean');
      expect(typeof SITE_CONFIG.auth.allowEmailVerification).toBe('boolean');
    });

    it('keeps every public auth surface enabled (Social / Community community is open signup)', () => {
      expect(SITE_CONFIG.auth.allowSelfRegistration).toBe(true);
      expect(SITE_CONFIG.auth.allowOAuth).toBe(true);
      expect(SITE_CONFIG.auth.allowMagicLink).toBe(true);
      expect(SITE_CONFIG.auth.allowEmailVerification).toBe(true);
    });
  });

  describe('commerce flag', () => {
    it('exposes the commerce surface flag', () => {
      expect(SITE_CONFIG.commerce).toBeDefined();
      expect(typeof SITE_CONFIG.commerce.enabled).toBe('boolean');
    });

    it('disables commerce surface (Social / Community is a community template, no Stripe)', () => {
      expect(SITE_CONFIG.commerce.enabled).toBe(false);
    });

    it('exposes the commerce.mode discriminant', () => {
      expect(SITE_CONFIG.commerce.mode).toBeDefined();
      expect(['none', 'subscription', 'payment', 'marketplace', 'both']).toContain(
        SITE_CONFIG.commerce.mode,
      );
    });

    it('keeps commerce.mode at the safe default (Social / Community commerce disabled)', () => {
      expect(SITE_CONFIG.commerce.mode).toBe('none');
    });

    it('exposes the commerce.requireAccount toggle', () => {
      expect(typeof SITE_CONFIG.commerce.requireAccount).toBe('boolean');
    });

    it('keeps commerce.requireAccount at the safe default (Social / Community commerce disabled)', () => {
      expect(SITE_CONFIG.commerce.requireAccount).toBe(true);
    });
  });
});
