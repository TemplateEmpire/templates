import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('@/lib/db', () => ({
  db: {},
}));

describe('account deletion demo-mode Stripe guards', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    vi.unstubAllGlobals();
    vi.resetModules();
  });

  it('does not delete Stripe customers when DEMO_MODE is set to 1', async () => {
    process.env.DEMO_MODE = '1';
    process.env.STRIPE_SECRET_KEY = 'sk_test_demo_guard';
    process.env.DATABASE_URL = 'file:./dev.db';
    process.env.JWT_SECRET = 'test-secret-that-is-at-least-32-characters-long!!';
    process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const { deleteStripeCustomers } = await import('@/services/account-deletion.service');

    await deleteStripeCustomers(['cus_demo_mode']);

    expect(fetchMock).not.toHaveBeenCalled();
  });
});
