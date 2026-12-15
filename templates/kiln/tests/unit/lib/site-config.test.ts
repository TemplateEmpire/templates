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

    it('defaults to the SaaS-Starter assumption (all auth flows enabled)', () => {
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

    it('defaults to enabled', () => {
      expect(SITE_CONFIG.commerce.enabled).toBe(true);
    });

    it('exposes the commerce.mode discriminant', () => {
      expect(SITE_CONFIG.commerce.mode).toBeDefined();
      expect(['subscription', 'payment']).toContain(SITE_CONFIG.commerce.mode);
    });

    it("sets commerce.mode to 'subscription' (the full-stack templates SaaS Starter)", () => {
      expect(SITE_CONFIG.commerce.mode).toBe('subscription');
    });

    it('exposes the commerce.requireAccount toggle', () => {
      expect(typeof SITE_CONFIG.commerce.requireAccount).toBe('boolean');
    });

    it('sets commerce.requireAccount to true (the full-stack templates B2B SaaS)', () => {
      expect(SITE_CONFIG.commerce.requireAccount).toBe(true);
    });
  });
});
