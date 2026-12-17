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
import {
  createOrder,
  createReview,
  ensureSellerForUser,
  exportProductsCsv,
  getAdminMarketplace,
  getCheckoutIntentDetailsForOrder,
  importProductsCsv,
  listProducts,
  moderateReview,
  releaseExpiredMarketplaceReservations,
  respondToReview,
  updateSellerTrustStatus,
} from '@/services/marketplace.service';

const now = new Date('2026-05-12T10:00:00.000Z').toISOString();

async function resetDb() {
  await db.delete(schema.marketplaceCommissions);
  await db.delete(schema.marketplaceReviews);
  await db.delete(schema.marketplaceOrderItems);
  await db.delete(schema.marketplaceOrders);
  await db.delete(schema.marketplaceProductImages);
  await db.delete(schema.marketplaceProductVariants);
  await db.delete(schema.marketplaceProducts);
  await db.delete(schema.marketplaceCategories);
  await db.delete(schema.marketplaceSellers);
  await db.delete(schema.users);
}

async function seedUser(id: string, email: string, name: string) {
  await db.insert(schema.users).values({
    id,
    email,
    emailVerified: true,
    passwordHash: 'hash',
    name,
    role: 'user',
    createdAt: now,
    updatedAt: now,
  });
}

describe('marketplace service', () => {
  beforeEach(async () => {
    await resetDb();
    await seedUser('seller-user', 'seller@example.com', 'Seller');
    await seedUser('buyer-user', 'buyer@example.com', 'Buyer');
  });

  it('imports seller products from CSV and exports them back out', async () => {
    const result = await importProductsCsv(
      'seller-user',
      [
        'title,description,status,price,stock,featured',
        '"Imported lamp","Warm desk lighting",active,49.99,15,true',
      ].join('\n'),
    );

    expect(result.importedCount).toBe(1);
    expect(result.errors).toEqual([]);

    const products = await listProducts('seller-user');
    expect(products.some((product) => product.title === 'Imported lamp')).toBe(true);

    const csv = await exportProductsCsv('seller-user');
    expect(csv).toContain('Imported lamp');
    expect(csv).toContain('active');
  });

  it('keeps reviews pending until moderation and refreshes product/seller ratings when published', async () => {
    const seller = await ensureSellerForUser('seller-user');
    const [product] = await listProducts('seller-user');
    expect(product).toBeDefined();

    const review = await createReview('buyer-user', {
      productId: product!.id,
      rating: 5,
      title: 'Excellent seller',
      body: 'Arrived quickly and matched the listing.',
    });
    expect(review.status).toBe('pending');

    await moderateReview(review.id, 'published');

    const [updatedProduct] = await db
      .select()
      .from(schema.marketplaceProducts)
      .where(eq(schema.marketplaceProducts.id, product!.id));
    const [updatedSeller] = await db
      .select()
      .from(schema.marketplaceSellers)
      .where(eq(schema.marketplaceSellers.id, seller.id));

    expect(updatedProduct?.ratingAverage).toBe(500);
    expect(updatedProduct?.reviewCount).toBe(1);
    expect(updatedSeller?.ratingAverage).toBe(500);
  });

  it('lets the owning seller respond to a review', async () => {
    const [product] = await listProducts('seller-user');
    expect(product).toBeDefined();

    const review = await createReview('buyer-user', {
      productId: product!.id,
      rating: 4,
      title: 'Helpful support',
      body: 'Seller answered quickly.',
    });

    const updated = await respondToReview('seller-user', review.id, {
      sellerResponse: 'Thanks for the thoughtful review.',
    });

    expect(updated.sellerResponse).toBe('Thanks for the thoughtful review.');
    expect(updated.sellerRespondedAt).toBeTruthy();
  });

  it('lets admins manage non-active seller trust state without hiding records', async () => {
    const seller = await ensureSellerForUser('seller-user');

    const suspended = await updateSellerTrustStatus(seller.id, 'suspended');
    expect(suspended.status).toBe('suspended');

    const admin = await getAdminMarketplace();
    const adminSeller = admin.sellers.find((item) => item.id === seller.id);

    expect(adminSeller?.status).toBe('suspended');
    expect(admin.metrics.some((metric) => metric.label === 'All sellers' && metric.value === '1')).toBe(true);
    expect(admin.metrics.some((metric) => metric.label === 'Active sellers' && metric.value === '0')).toBe(true);
  });

  it('creates public orders as pending and reserves stock until payment settles', async () => {
    const [product] = await listProducts('seller-user');
    expect(product).toBeDefined();

    const order = await createOrder(null, {
      buyerEmail: 'guest@example.com',
      buyerName: 'Guest Buyer',
      shippingCity: 'London',
      items: [{ productId: product!.id, quantity: 2 }],
    });

    const [savedOrder] = await db
      .select()
      .from(schema.marketplaceOrders)
      .where(eq(schema.marketplaceOrders.id, order.id));
    const commissions = await db.select().from(schema.marketplaceCommissions);
    const [updatedProduct] = await db
      .select()
      .from(schema.marketplaceProducts)
      .where(eq(schema.marketplaceProducts.id, product!.id));

    expect(savedOrder?.status).toBe('pending');
    expect(savedOrder?.paymentStatus).toBe('unpaid');
    expect(commissions).toHaveLength(0);
    expect(updatedProduct?.stockQuantity).toBe(product!.stockQuantity);
    expect(updatedProduct?.reservedQuantity).toBe(product!.reservedQuantity + 2);
  });

  it('blocks checkout when a seller is suspended after the order is reserved', async () => {
    const seller = await ensureSellerForUser('seller-user');
    await db
      .update(schema.marketplaceSellers)
      .set({ stripeAccountId: 'acct_test_seller' })
      .where(eq(schema.marketplaceSellers.id, seller.id));

    const [product] = await listProducts('seller-user');
    expect(product).toBeDefined();

    const order = await createOrder(null, {
      buyerEmail: 'guest@example.com',
      buyerName: 'Guest Buyer',
      shippingCity: 'London',
      items: [{ productId: product!.id, quantity: 1 }],
    });

    await updateSellerTrustStatus(seller.id, 'suspended');

    await expect(getCheckoutIntentDetailsForOrder(order.id, null)).rejects.toMatchObject({
      code: 'SELLER_NOT_ACTIVE',
      statusCode: 422,
    });
  });

  it('expires abandoned pending orders and releases reserved stock', async () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-05-13T10:00:00.000Z'));
    try {
      const [product] = await listProducts('seller-user');
      expect(product).toBeDefined();

      const order = await createOrder(null, {
        buyerEmail: 'guest@example.com',
        buyerName: 'Guest Buyer',
        shippingCity: 'London',
        items: [{ productId: product!.id, quantity: 1 }],
      });

      vi.setSystemTime(new Date('2026-05-13T10:31:00.000Z'));
      await expect(releaseExpiredMarketplaceReservations()).resolves.toBe(1);

      const [savedOrder] = await db
        .select()
        .from(schema.marketplaceOrders)
        .where(eq(schema.marketplaceOrders.id, order.id));
      const [savedItem] = await db
        .select()
        .from(schema.marketplaceOrderItems)
        .where(eq(schema.marketplaceOrderItems.orderId, order.id));
      const [updatedProduct] = await db
        .select()
        .from(schema.marketplaceProducts)
        .where(eq(schema.marketplaceProducts.id, product!.id));

      expect(savedOrder?.status).toBe('expired');
      expect(savedItem?.fulfillmentStatus).toBe('reservation_expired');
      expect(updatedProduct?.reservedQuantity).toBe(product!.reservedQuantity);
    } finally {
      vi.useRealTimers();
    }
  });
});
