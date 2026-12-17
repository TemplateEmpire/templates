// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { eq } from 'drizzle-orm';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const { PGlite } = await import('@electric-sql/pglite');
  const { drizzle } = await import('drizzle-orm/pglite');
  const { migrate } = await import('drizzle-orm/pglite/migrator');
  const schemaMod = await import('@/lib/db/schema');
  const client = new PGlite();
  const db = drizzle(client, { schema: schemaMod });
  await migrate(db, { migrationsFolder: './src/lib/db/migrations' });
  return { db };
});

import { db } from '@/lib/db';
import { handleMarketplaceStripeWebhookEvent } from '@/services/marketplace-stripe-webhook.service';

const now = new Date('2026-05-31T10:00:00.000Z').toISOString();

async function resetDb() {
  await db.delete(schema.auditLog);
  await db.delete(schema.marketplaceCommissions);
  await db.delete(schema.marketplaceOrderItems);
  await db.delete(schema.marketplaceOrders);
  await db.delete(schema.marketplaceProducts);
  await db.delete(schema.marketplaceSellers);
  await db.delete(schema.users);
}

async function seedPendingOrder(opts: { reserved?: boolean } = {}) {
  const reserved = opts.reserved ?? true;
  await db.insert(schema.users).values({
    id: 'buyer-1',
    email: 'buyer@example.com',
    emailVerified: true,
    passwordHash: 'hash',
    name: 'Buyer',
    role: 'user',
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.users).values({
    id: 'seller-user-1',
    email: 'seller@example.com',
    emailVerified: true,
    passwordHash: 'hash',
    name: 'Seller',
    role: 'user',
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.marketplaceSellers).values({
    id: 'seller-1',
    userId: 'seller-user-1',
    storeName: 'Seller',
    slug: 'seller',
    status: 'active',
    payoutStatus: 'ready',
    commissionRateBps: 1200,
    stripeAccountId: 'acct_seller',
    ratingAverage: 0,
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.marketplaceProducts).values({
    id: 'product-1',
    sellerId: 'seller-1',
    title: 'Webhook product',
    slug: 'webhook-product',
    status: 'active',
    priceCents: 5000,
    currency: 'usd',
    stockQuantity: 8,
    reservedQuantity: reserved ? 2 : 0,
    ratingAverage: 0,
    reviewCount: 0,
    featured: false,
    metadata: {},
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.marketplaceOrders).values({
    id: 'order-1',
    buyerUserId: 'buyer-1',
    orderNumber: 'AGO-100',
    status: 'pending',
    paymentStatus: 'unpaid',
    subtotalCents: 10000,
    platformFeeCents: 1200,
    totalCents: 10000,
    currency: 'usd',
    buyerEmail: 'buyer@example.com',
    buyerName: 'Buyer',
    shippingCity: 'London',
    createdAt: now,
    updatedAt: now,
  });
  await db.insert(schema.marketplaceOrderItems).values({
    id: 'item-1',
    orderId: 'order-1',
    sellerId: 'seller-1',
    productId: 'product-1',
    productTitle: 'Webhook product',
    quantity: 2,
    unitPriceCents: 5000,
    totalCents: 10000,
    fulfillmentStatus: reserved ? 'reserved' : 'pending_payment',
    createdAt: now,
  });
}

describe('marketplace Stripe webhook service', () => {
  beforeEach(async () => {
    vi.unstubAllEnvs();
    await resetDb();
    await seedPendingOrder();
  });

  it('captures marketplace order state only after payment_intent.succeeded', async () => {
    await db.transaction(async (tx) => {
      await handleMarketplaceStripeWebhookEvent(
        'payment_intent.succeeded',
        {
          id: 'pi_123',
          metadata: { orderId: 'order-1' },
        },
        tx,
      );
    });

    const [order] = await db
      .select()
      .from(schema.marketplaceOrders)
      .where(eq(schema.marketplaceOrders.id, 'order-1'));
    const [product] = await db
      .select()
      .from(schema.marketplaceProducts)
      .where(eq(schema.marketplaceProducts.id, 'product-1'));
    const commissions = await db.select().from(schema.marketplaceCommissions);
    const auditRows = await db.select().from(schema.auditLog);

    expect(order?.status).toBe('paid');
    expect(order?.paymentStatus).toBe('paid');
    expect(product?.stockQuantity).toBe(6);
    expect(product?.reservedQuantity).toBe(0);
    expect(commissions).toHaveLength(1);
    expect(commissions[0]?.amountCents).toBe(1200);
    expect(auditRows.map((row) => row.action)).toContain('commerce.connect.payment_succeeded');
  });

  it('processes live marketplace webhooks in production even when DEMO_MODE is true', async () => {
    vi.stubEnv('NODE_ENV', 'production');
    vi.stubEnv('DEMO_MODE', 'true');
    vi.stubEnv('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5440/stallwold_marketplace');
    vi.resetModules();
    const { handleMarketplaceStripeWebhookEvent: handleFreshWebhookEvent } = await import(
      '@/services/marketplace-stripe-webhook.service'
    );

    await db.transaction(async (tx) => {
      await handleFreshWebhookEvent(
        'payment_intent.succeeded',
        {
          id: 'pi_live_demo_flag',
          metadata: { orderId: 'order-1' },
        },
        tx,
      );
    });

    const [order] = await db
      .select()
      .from(schema.marketplaceOrders)
      .where(eq(schema.marketplaceOrders.id, 'order-1'));

    expect(order?.status).toBe('paid');
    expect(order?.paymentStatus).toBe('paid');
  });

  it('releases reserved inventory when payment fails', async () => {
    await db.transaction(async (tx) => {
      await handleMarketplaceStripeWebhookEvent(
        'payment_intent.payment_failed',
        {
          id: 'pi_failed',
          metadata: { orderId: 'order-1' },
        },
        tx,
      );
    });

    const [order] = await db
      .select()
      .from(schema.marketplaceOrders)
      .where(eq(schema.marketplaceOrders.id, 'order-1'));
    const [product] = await db
      .select()
      .from(schema.marketplaceProducts)
      .where(eq(schema.marketplaceProducts.id, 'product-1'));
    const [item] = await db
      .select()
      .from(schema.marketplaceOrderItems)
      .where(eq(schema.marketplaceOrderItems.id, 'item-1'));
    const commissions = await db.select().from(schema.marketplaceCommissions);

    expect(order?.status).toBe('payment_failed');
    expect(order?.paymentStatus).toBe('failed');
    expect(product?.stockQuantity).toBe(8);
    expect(product?.reservedQuantity).toBe(0);
    expect(item?.fulfillmentStatus).toBe('payment_failed');
    expect(commissions).toHaveLength(0);
  });

  it('captures legacy unpaid orders that predate reservation tracking', async () => {
    await resetDb();
    await seedPendingOrder({ reserved: false });

    await db.transaction(async (tx) => {
      await handleMarketplaceStripeWebhookEvent(
        'payment_intent.succeeded',
        {
          id: 'pi_legacy',
          metadata: { orderId: 'order-1' },
        },
        tx,
      );
    });

    const [order] = await db
      .select()
      .from(schema.marketplaceOrders)
      .where(eq(schema.marketplaceOrders.id, 'order-1'));
    const [product] = await db
      .select()
      .from(schema.marketplaceProducts)
      .where(eq(schema.marketplaceProducts.id, 'product-1'));

    expect(order?.paymentStatus).toBe('paid');
    expect(product?.stockQuantity).toBe(6);
    expect(product?.reservedQuantity).toBe(0);
  });

  it('does not release aggregate reservations for legacy failed orders', async () => {
    await resetDb();
    await seedPendingOrder({ reserved: false });
    await db
      .update(schema.marketplaceProducts)
      .set({ reservedQuantity: 2 })
      .where(eq(schema.marketplaceProducts.id, 'product-1'));

    await db.transaction(async (tx) => {
      await handleMarketplaceStripeWebhookEvent(
        'payment_intent.payment_failed',
        {
          id: 'pi_failed_legacy',
          metadata: { orderId: 'order-1' },
        },
        tx,
      );
    });

    const [product] = await db
      .select()
      .from(schema.marketplaceProducts)
      .where(eq(schema.marketplaceProducts.id, 'product-1'));

    expect(product?.reservedQuantity).toBe(2);
  });
});
