// @vitest-environment node
/**
 * Phase 3.3 - /api/marketplace/checkout integration test.
 *
 * Asserts:
 *   1. mode='marketplace' + valid body -> 200 with clientSecret + paymentIntentId
 *   2. mode='subscription' -> 404 (not shipped in Marketplace)
 *   3. mode='payment' -> 404
 *   4. unknown vendor -> 404 UNKNOWN_VENDOR
 *   5. vendor without chargesEnabled -> 422 VENDOR_NOT_READY
 */
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import * as schema from '@/lib/db/schema';

// Stub Stripe at the fetch boundary — never hit the wire.
const ORIGINAL_FETCH = global.fetch;

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const s = await import('@/lib/db/schema');
  const client = new PGlite();
  const db = drizzle(client, { schema: s });
  await migrate(db, { migrationsFolder: './src/lib/db/migrations' });
  return { db };
});

// Bypass auth — the route's session resolution is independent of marketplace logic.
vi.mock('@/lib/auth/get-session', () => ({
  getSession: vi.fn(async () => ({ userId: 'user-1', email: 'b@example.com', role: 'user' })),
  requireSession: vi.fn(async () => ({ userId: 'user-1', email: 'b@example.com', role: 'user' })),
}));

// Pass-through rate limit so we never get 429-stalls in test runs.
vi.mock('@/lib/rate-limit', async () => {
  const actual = await vi.importActual<typeof import('@/lib/rate-limit')>('@/lib/rate-limit');
  return { ...actual, rateLimitResponse: vi.fn(async () => null) };
});

import { db } from '@/lib/db';

function isNotFoundError(err: unknown): boolean {
  if (!err) return false;
  const e = err as { digest?: unknown; message?: unknown };
  if (typeof e.digest === 'string') return /NOT_FOUND|404/i.test(e.digest);
  if (typeof e.message === 'string') return /NOT_FOUND|404/i.test(e.message);
  return false;
}

async function postBody(body: unknown): Promise<Response> {
  const { POST } = await import('@/app/api/marketplace/checkout/route');
  const req = new Request('http://localhost/api/marketplace/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return POST(req as unknown as import('next/server').NextRequest);
}

async function seedVendorOrder(options: {
  stripeAccountId?: string;
  seedConnectAccount?: boolean;
  chargesEnabled?: boolean;
} = {}) {
  const stripeAccountId = options.stripeAccountId ?? 'acct_vendor_ok';
  const seedConnectAccount = options.seedConnectAccount ?? true;
  const chargesEnabled = options.chargesEnabled ?? true;
  const now = new Date().toISOString();
  await db.insert(schema.users).values({
    id: 'user-vendor',
    email: 'v@example.com',
    emailVerified: true,
    passwordHash: 'hash',
    name: 'Vendor',
    role: 'user',
    createdAt: now,
    updatedAt: now,
  });
  if (seedConnectAccount) {
    await db.insert(schema.connectAccounts).values({
      id: 'ca-1',
      userId: 'user-vendor',
      stripeAccountId,
      chargesEnabled,
      payoutsEnabled: chargesEnabled,
      detailsSubmitted: chargesEnabled,
      country: 'US',
      createdAt: now,
      updatedAt: now,
    });
  }
  await db.insert(schema.marketplaceSellers).values({
    id: 'seller-1',
    userId: 'user-vendor',
    storeName: 'Vendor',
    slug: 'vendor',
    status: 'active',
    payoutStatus: 'ready',
    commissionRateBps: 1250,
    stripeAccountId,
    ratingAverage: 0,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.marketplaceProducts).values({
    id: 'product-1',
    sellerId: 'seller-1',
    title: 'Server priced product',
    slug: 'server-priced-product',
    status: 'active',
    priceCents: 5000,
    currency: 'usd',
    stockQuantity: 10,
    reservedQuantity: 0,
    ratingAverage: 0,
    reviewCount: 0,
    featured: false,
    metadata: {},
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.marketplaceOrders).values({
    id: 'order-1',
    buyerUserId: 'user-1',
    orderNumber: 'STW-ORDER-1',
    status: 'pending',
    paymentStatus: 'unpaid',
    subtotalCents: 10000,
    platformFeeCents: 1250,
    totalCents: 10000,
    currency: 'usd',
    buyerEmail: 'b@example.com',
    buyerName: 'Buyer',
    shippingCity: 'Austin',
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.marketplaceOrderItems).values({
    id: 'item-1',
    orderId: 'order-1',
    sellerId: 'seller-1',
    productId: 'product-1',
    productTitle: 'Server priced product',
    quantity: 2,
    unitPriceCents: 5000,
    totalCents: 10000,
    fulfillmentStatus: 'pending_payment',
    createdAt: now,
  });
}

describe('/api/marketplace/checkout', () => {
  beforeEach(async () => {
    vi.resetModules();
    vi.unstubAllEnvs();
    // Demo-mode short-circuit: stripe-connect.service returns a stub PaymentIntent
    // without hitting fetch. Keeps the test deterministic and isolated.
    vi.stubEnv('STRIPE_SECRET_KEY', '');

    await db.delete(schema.auditLog);
    await db.delete(schema.marketplaceCommissions);
    await db.delete(schema.marketplaceOrderItems);
    await db.delete(schema.marketplaceOrders);
    await db.delete(schema.marketplaceProducts);
    await db.delete(schema.marketplaceSellers);
    await db.delete(schema.connectAccounts);
    await db.delete(schema.users);

    const now = new Date().toISOString();
    await db.insert(schema.users).values({
      id: 'user-1',
      email: 'b@example.com',
      emailVerified: true,
      passwordHash: 'hash',
      name: 'Buyer',
      role: 'user',
      createdAt: now,
      updatedAt: now,
    });
  });

  afterEach(() => {
    global.fetch = ORIGINAL_FETCH;
    vi.restoreAllMocks();
  });

  it("returns 200 + clientSecret when mode='marketplace' and order vendor is ready", async () => {
    vi.doMock('@/lib/site-config', () => ({
      SITE_CONFIG: {
        commerce: { enabled: true, mode: 'marketplace', requireAccount: true },
      },
    }));

    await seedVendorOrder();

    const res = await postBody({ orderId: 'order-1' });
    expect(res.status).toBe(200);
    const json = (await res.json()) as {
      data: { clientSecret: string; paymentIntentId: string; amount: number; publishableKey: string | null };
    };
    expect(json.data.clientSecret).toMatch(/_secret_/);
    // No Stripe keys in tests, so the PaymentIntent is a stand-in and there is
    // no card form to show.
    expect(json.data.publishableKey).toBeNull();
    expect(json.data.paymentIntentId).toMatch(/^pi_demo_/);
    expect(json.data.amount).toBe(10000);

    const auditRows = await db.select().from(schema.auditLog);
    expect(auditRows.map((row) => row.action)).not.toContain('commerce.connect.payment_succeeded');
  });

  it('ignores client-supplied amount and fee values when creating the PaymentIntent', async () => {
    vi.doMock('@/lib/site-config', () => ({
      SITE_CONFIG: {
        commerce: { enabled: true, mode: 'marketplace', requireAccount: true },
      },
    }));

    await seedVendorOrder();

    const res = await postBody({
      orderId: 'order-1',
      amount: 1,
      applicationFeeAmount: 0,
      vendorAccountId: 'acct_attacker',
      currency: 'usd',
    });
    expect(res.status).toBe(200);
    const json = (await res.json()) as { data: { amount: number; currency: string } };
    expect(json.data.amount).toBe(10000);
    expect(json.data.currency).toBe('usd');
  });

  it("returns 404 when mode='subscription' (not shipped in Marketplace)", async () => {
    vi.doMock('@/lib/site-config', () => ({
      SITE_CONFIG: {
        commerce: { enabled: true, mode: 'subscription', requireAccount: true },
      },
    }));

    let captured: unknown;
    try {
      const res = await postBody({
        vendorAccountId: 'acct_x',
        amount: 5000,
        currency: 'usd',
        commissionPct: 10,
      });
      expect(res.status).toBe(404);
      return;
    } catch (err) {
      captured = err;
    }
    expect(isNotFoundError(captured)).toBe(true);
  });

  it("returns 404 when mode='payment' (not shipped in Marketplace)", async () => {
    vi.doMock('@/lib/site-config', () => ({
      SITE_CONFIG: {
        commerce: { enabled: true, mode: 'payment', requireAccount: false },
      },
    }));

    let captured: unknown;
    try {
      const res = await postBody({
        vendorAccountId: 'acct_x',
        amount: 5000,
        currency: 'usd',
        commissionPct: 10,
      });
      expect(res.status).toBe(404);
      return;
    } catch (err) {
      captured = err;
    }
    expect(isNotFoundError(captured)).toBe(true);
  });

  it('rejects unknown vendor with 404 UNKNOWN_VENDOR', async () => {
    vi.doMock('@/lib/site-config', () => ({
      SITE_CONFIG: {
        commerce: { enabled: true, mode: 'marketplace', requireAccount: true },
      },
    }));

    await seedVendorOrder({
      stripeAccountId: 'acct_does_not_exist',
      seedConnectAccount: false,
    });

    const res = await postBody({ orderId: 'order-1' });
    expect(res.status).toBe(404);
    const json = (await res.json()) as { error: { code: string } };
    expect(json.error.code).toBe('UNKNOWN_VENDOR');
  });

  it('rejects vendor without chargesEnabled with 422 VENDOR_NOT_READY', async () => {
    vi.doMock('@/lib/site-config', () => ({
      SITE_CONFIG: {
        commerce: { enabled: true, mode: 'marketplace', requireAccount: true },
      },
    }));

    await seedVendorOrder({
      stripeAccountId: 'acct_vendor_pending',
      chargesEnabled: false,
    });

    const res = await postBody({ orderId: 'order-1' });
    expect(res.status).toBe(422);
    const json = (await res.json()) as { error: { code: string } };
    expect(json.error.code).toBe('VENDOR_NOT_READY');
  });
});
