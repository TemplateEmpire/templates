/**
 * Phase 3.3 — Stripe Connect service shim.
 *
 * Asserts the contract of the four primitive operations:
 *   1. createExpressAccount → returns an `acct_*` ID
 *   2. createAccountLink    → returns onboarding URL + expiry
 *   3. getAccountStatus     → returns capability flags + requirements
 *   4. createPaymentIntentWithSplit → posts transfer_data.destination +
 *                                     application_fee_amount to Stripe
 *
 * Stripe is mocked at the `fetch` boundary — we never make a network call.
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

vi.mock('@/lib/db', () => ({ db: {} }));

const ORIGINAL_FETCH = global.fetch;

function makeFetchSpy(responseBody: unknown) {
  return vi.fn<(url: string | URL | Request, init?: RequestInit) => Promise<Response>>(
    async () =>
      new Response(JSON.stringify(responseBody), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      }),
  );
}

describe('stripe-connect.service', () => {
  beforeEach(() => {
    vi.unstubAllEnvs();
    vi.stubEnv('STRIPE_SECRET_KEY', 'sk_test_dummy');
    vi.stubEnv('DEMO_MODE', 'false');
    vi.resetModules();
  });

  afterEach(() => {
    global.fetch = ORIGINAL_FETCH;
    vi.restoreAllMocks();
  });

  describe('createExpressAccount', () => {
    it('posts to /v1/accounts with type=express and returns the account ID', async () => {
      const fetchSpy = makeFetchSpy({ id: 'acct_1ABC', charges_enabled: false });
      global.fetch = fetchSpy as unknown as typeof fetch;

      const { createExpressAccount } = await import('@/services/stripe-connect.service');
      const result = await createExpressAccount({
        email: 'vendor@example.com',
        country: 'US',
      });

      expect(result).toEqual({ accountId: 'acct_1ABC' });
      expect(fetchSpy).toHaveBeenCalledOnce();
      const call = fetchSpy.mock.calls[0]!;
      const url = call[0];
      const init = call[1];
      expect(String(url)).toContain('/v1/accounts');
      const body = (init?.body as URLSearchParams).toString();
      expect(body).toContain('type=express');
      expect(body).toContain('email=vendor%40example.com');
      expect(body).toContain('country=US');
      expect(body).toContain('capabilities%5Btransfers%5D%5Brequested%5D=true');
      expect((init?.headers as Record<string, string>)['Idempotency-Key']).toMatch(
        /^connect:account:[a-f0-9]{16}:\d+$/,
      );
    });

    it('rejects invalid country codes with VALIDATION_ERROR', async () => {
      const { createExpressAccount } = await import('@/services/stripe-connect.service');
      await expect(
        createExpressAccount({ email: 'v@example.com', country: 'USA' }),
      ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    });

    it('returns a deterministic stub in demo mode', async () => {
      vi.stubEnv('STRIPE_SECRET_KEY', '');
      vi.resetModules();
      const { createExpressAccount } = await import('@/services/stripe-connect.service');
      const a = await createExpressAccount({ email: 'v@example.com', country: 'US' });
      const b = await createExpressAccount({ email: 'v@example.com', country: 'US' });
      expect(a.accountId).toBe(b.accountId);
      expect(a.accountId).toMatch(/^acct_demo_[a-f0-9]{16}$/);
    });

    it('fails closed in production when demo mode is enabled without live Stripe config', async () => {
      vi.stubEnv('NODE_ENV', 'production');
      vi.stubEnv('DEMO_MODE', 'true');
      vi.stubEnv('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5440/stallwold_marketplace');
      vi.stubEnv('STRIPE_SECRET_KEY', '');
      vi.stubEnv('STRIPE_WEBHOOK_SECRET', '');
      vi.resetModules();

      const { createExpressAccount } = await import('@/services/stripe-connect.service');

      await expect(
        createExpressAccount({ email: 'v@example.com', country: 'US' }),
      ).rejects.toMatchObject({ code: 'STRIPE_NOT_CONFIGURED' });
    });
  });

  describe('createAccountLink', () => {
    it('returns the onboarding URL and expiry', async () => {
      const fetchSpy = makeFetchSpy({
        url: 'https://connect.stripe.com/setup/abc',
        expires_at: 12345,
      });
      global.fetch = fetchSpy as unknown as typeof fetch;

      const { createAccountLink } = await import('@/services/stripe-connect.service');
      const result = await createAccountLink({
        accountId: 'acct_1ABC',
        returnUrl: 'https://example.com/onboard/done',
        refreshUrl: 'https://example.com/onboard/retry',
      });

      expect(result.url).toBe('https://connect.stripe.com/setup/abc');
      expect(result.expiresAt).toBe(12345);
      const init = fetchSpy.mock.calls[0]![1];
      const body = (init?.body as URLSearchParams).toString();
      expect(body).toContain('account=acct_1ABC');
      expect(body).toContain('type=account_onboarding');
    });
  });

  describe('getAccountStatus', () => {
    it('passes through Stripe requirements shape', async () => {
      global.fetch = makeFetchSpy({
        id: 'acct_1ABC',
        charges_enabled: true,
        payouts_enabled: false,
        details_submitted: true,
        requirements: {
          currently_due: ['individual.id_number'],
          eventually_due: [],
          past_due: [],
          disabled_reason: null,
        },
      }) as unknown as typeof fetch;

      const { getAccountStatus } = await import('@/services/stripe-connect.service');
      const status = await getAccountStatus('acct_1ABC');

      expect(status).toEqual({
        accountId: 'acct_1ABC',
        chargesEnabled: true,
        payoutsEnabled: false,
        detailsSubmitted: true,
        requirements: {
          currentlyDue: ['individual.id_number'],
          eventuallyDue: [],
          pastDue: [],
          disabledReason: null,
        },
      });
    });
  });

  describe('createPaymentIntentWithSplit', () => {
    it('posts transfer_data[destination] and application_fee_amount', async () => {
      const fetchSpy = makeFetchSpy({
        id: 'pi_1ABC',
        client_secret: 'pi_1ABC_secret_xyz',
        status: 'requires_payment_method',
        amount: 5000,
        currency: 'usd',
      });
      global.fetch = fetchSpy as unknown as typeof fetch;

      const { createPaymentIntentWithSplit } = await import(
        '@/services/stripe-connect.service'
      );
      const result = await createPaymentIntentWithSplit({
        amount: 5000,
        currency: 'usd',
        vendorAccountId: 'acct_vendor',
        applicationFeeAmount: 500,
        metadata: { orderId: 'ord_1' },
      });

      expect(result.paymentIntentId).toBe('pi_1ABC');
      expect(result.clientSecret).toBe('pi_1ABC_secret_xyz');
      const init = fetchSpy.mock.calls[0]![1];
      const body = (init?.body as URLSearchParams).toString();
      expect(body).toContain('amount=5000');
      expect(body).toContain('currency=usd');
      expect(body).toContain('application_fee_amount=500');
      expect(body).toContain('transfer_data%5Bdestination%5D=acct_vendor');
      expect(body).toContain('metadata%5BorderId%5D=ord_1');
      const idemKey = (init?.headers as Record<string, string>)['Idempotency-Key'];
      expect(idemKey).toBe('marketplace:pi:order:ord_1');
    });

    it('rejects when applicationFeeAmount >= amount', async () => {
      const { createPaymentIntentWithSplit } = await import(
        '@/services/stripe-connect.service'
      );
      await expect(
        createPaymentIntentWithSplit({
          amount: 1000,
          currency: 'usd',
          vendorAccountId: 'acct_vendor',
          applicationFeeAmount: 1000,
        }),
      ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    });

    it('rejects non-positive amount', async () => {
      const { createPaymentIntentWithSplit } = await import(
        '@/services/stripe-connect.service'
      );
      await expect(
        createPaymentIntentWithSplit({
          amount: 0,
          currency: 'usd',
          vendorAccountId: 'acct_vendor',
          applicationFeeAmount: 0,
        }),
      ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    });

    it('requires marketplace order metadata for live payment idempotency', async () => {
      const { createPaymentIntentWithSplit } = await import(
        '@/services/stripe-connect.service'
      );
      await expect(
        createPaymentIntentWithSplit({
          amount: 5000,
          currency: 'usd',
          vendorAccountId: 'acct_vendor',
          applicationFeeAmount: 500,
        }),
      ).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
    });
  });
});
