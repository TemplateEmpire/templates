import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  getOrder: vi.fn(),
  markStoreOrderPaid: vi.fn(),
  releaseStoreOrderHold: vi.fn(),
  loggerError: vi.fn(),
  loggerInfo: vi.fn(),
  loggerWarn: vi.fn(),
}));

vi.mock('@/lib/commerce/service', () => ({
  getOrder: mocks.getOrder,
  markStoreOrderPaid: mocks.markStoreOrderPaid,
  releaseStoreOrderHold: mocks.releaseStoreOrderHold,
}));

vi.mock('@/lib/env', () => ({
  env: { DEMO_MODE: false },
}));

vi.mock('@/lib/logger', () => ({
  logger: {
    error: mocks.loggerError,
    info: mocks.loggerInfo,
    warn: mocks.loggerWarn,
  },
}));

vi.mock('@/lib/db', () => ({
  db: {},
}));

import { handleStoreStripeWebhook } from '@/services/store-stripe-webhook.service';

describe('handleStoreStripeWebhook', () => {
  const originalStripeKey = process.env.STRIPE_SECRET_KEY;

  beforeEach(() => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_store';
    mocks.getOrder.mockResolvedValue({
      id: 'order-1',
      status: 'pending_payment',
      totalCents: 20000,
      stripeCheckoutSessionId: 'cs_test_paid',
    });
    mocks.markStoreOrderPaid.mockReset();
    mocks.releaseStoreOrderHold.mockReset();
    mocks.releaseStoreOrderHold.mockResolvedValue({ released: true });
    mocks.loggerError.mockReset();
    mocks.loggerInfo.mockReset();
    mocks.loggerWarn.mockReset();
  });

  afterEach(() => {
    if (originalStripeKey === undefined) {
      delete process.env.STRIPE_SECRET_KEY;
    } else {
      process.env.STRIPE_SECRET_KEY = originalStripeKey;
    }
  });

  it('waits for async payment success before fulfilling unpaid Checkout sessions', async () => {
    await handleStoreStripeWebhook('checkout.session.completed', {
      id: 'cs_test_unpaid',
      payment_status: 'unpaid',
      payment_intent: 'pi_test_unpaid',
      metadata: { storeOrderId: 'order-1' },
    });

    expect(mocks.markStoreOrderPaid).not.toHaveBeenCalled();
  });

  it('fulfils a store order when a completed Checkout session is paid', async () => {
    await handleStoreStripeWebhook('checkout.session.completed', {
      id: 'cs_test_paid',
      payment_status: 'paid',
      payment_intent: 'pi_test_paid',
      amount_total: 20000,
      currency: 'usd',
      metadata: { storeOrderId: 'order-1' },
    });

    expect(mocks.markStoreOrderPaid).toHaveBeenCalledWith(
      'order-1',
      {
        stripeCheckoutSessionId: 'cs_test_paid',
        stripePaymentIntentId: 'pi_test_paid',
      },
      {},
    );
  });

  it('fulfils a store order on async payment success', async () => {
    mocks.getOrder.mockResolvedValue({
      id: 'order-2',
      status: 'pending_payment',
      totalCents: 30000,
      stripeCheckoutSessionId: 'cs_test_async',
    });
    await handleStoreStripeWebhook('checkout.session.async_payment_succeeded', {
      id: 'cs_test_async',
      payment_status: 'paid',
      payment_intent: 'pi_test_async',
      amount_total: 30000,
      currency: 'usd',
      metadata: { storeOrderId: 'order-2' },
    });

    expect(mocks.markStoreOrderPaid).toHaveBeenCalledWith(
      'order-2',
      {
        stripeCheckoutSessionId: 'cs_test_async',
        stripePaymentIntentId: 'pi_test_async',
      },
      {},
    );
  });

  it('does not fulfil when the Stripe amount differs from the local order', async () => {
    await handleStoreStripeWebhook('checkout.session.completed', {
      id: 'cs_test_paid',
      payment_status: 'paid',
      payment_intent: 'pi_test_paid',
      amount_total: 19999,
      currency: 'usd',
      metadata: { storeOrderId: 'order-1' },
    });

    expect(mocks.markStoreOrderPaid).not.toHaveBeenCalled();
    expect(mocks.loggerError).toHaveBeenCalled();
  });

  it('releases a pending hold when Checkout expires', async () => {
    await handleStoreStripeWebhook('checkout.session.expired', {
      id: 'cs_test_expired',
      metadata: { storeOrderId: 'order-1' },
    });

    expect(mocks.releaseStoreOrderHold).toHaveBeenCalledWith('order-1', 'checkout.session.expired', {});
  });
});
