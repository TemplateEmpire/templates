/**
 * Phase 3.2 - commerce.mode routing in createCheckoutSession. The inherited
 * billing service is subscription-only; payment/guest checkout belongs in
 * family-specific commerce templates and their own domain routes.
 */
import { describe, it, expect, vi, afterEach } from 'vitest';

vi.mock('@/lib/db', () => ({ db: {} }));

afterEach(() => {
  vi.resetModules();
  vi.unstubAllEnvs();
});

describe('commerce.mode = payment', () => {
  it('fails closed in the inherited subscription checkout service', async () => {
    vi.doMock('@/lib/site-config', () => ({
      SITE_CONFIG: {
        commerce: { enabled: true, mode: 'payment', requireAccount: false },
      },
    }));

    const { createCheckoutSession } = await import('@/services/billing.service');

    await expect(
      createCheckoutSession('user-1', 'plan-pro', 'monthly'),
    ).rejects.toMatchObject({
      code: 'NOT_IMPLEMENTED',
      statusCode: 501,
    });
  });
});
