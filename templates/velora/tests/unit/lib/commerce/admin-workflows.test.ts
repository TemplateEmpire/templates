// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { drizzle } from 'drizzle-orm/pglite';
import { migrate } from 'drizzle-orm/pglite/migrator';
import { PGlite } from '@electric-sql/pglite';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';
import * as schema from '@/lib/db/schema';

vi.mock('@/lib/db', async () => {
  const schemaMod = await import('@/lib/db/schema');
  const client = new PGlite();
  const testDb = drizzle(client, { schema: schemaMod });
  await migrate(testDb, { migrationsFolder: './src/lib/db/migrations' });
  return { db: testDb };
});

vi.mock('@/lib/email', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@/lib/email')>();
  return {
    ...actual,
    sendEmail: vi.fn(async () => {}),
  };
});

import { db } from '@/lib/db';
import { sendEmail } from '@/lib/email';
import {
  buildOrderInvoice,
  createCheckoutOrder,
  createDemoOrder,
  getCheckoutSuccessOrder,
  createStoreCoupon,
  createStoreProduct,
  exportProductsCsv,
  importProductsCsv,
  markStoreOrderPaid,
  updateStoreOrderStatus,
  updateStoreProduct,
} from '@/lib/commerce/service';

const now = '2026-05-01T10:00:00.000Z';

async function resetCommerceData() {
  await db.delete(schema.storeOrderEvents);
  await db.delete(schema.storeOrderItems);
  await db.delete(schema.storeOrders);
  await db.delete(schema.storeWishlistItems);
  await db.delete(schema.storeReviews);
  await db.delete(schema.storeCartItems);
  await db.delete(schema.storeCarts);
  await db.delete(schema.storeProductImages);
  await db.delete(schema.storeProductVariants);
  await db.delete(schema.storeProducts);
  await db.delete(schema.storeCoupons);
  await db.delete(schema.storeCategories);
}

async function seedCategory() {
  await db.insert(schema.storeCategories).values({
    id: 'cat-home',
    slug: 'home',
    name: 'Home',
    parentId: null,
    description: 'Home goods',
    createdAt: now,
    updatedAt: now,
  });
}

describe('commerce admin workflows', () => {
  beforeEach(async () => {
    process.env.COMMERCE_DB_TEST = 'true';
    process.env.DEMO_MODE = '';
    process.env.NEXT_PUBLIC_APP_URL = 'http://localhost:3000';
    process.env.STRIPE_SECRET_KEY = '';
    process.env.STRIPE_WEBHOOK_SECRET = '';
    vi.restoreAllMocks();
    await resetCommerceData();
    await seedCategory();
  });

  it('creates and updates products with variants and images', async () => {
    const product = await createStoreProduct({
      slug: 'admin-desk-lamp',
      categorySlug: 'home',
      name: 'Admin desk lamp',
      description: 'A product created through the store admin workflow.',
      priceCents: 12000,
      compareAtCents: 15000,
      status: 'draft',
      badges: ['new'],
      imageTone: 'from-primary/20 to-secondary/20',
      seoTitle: 'Admin desk lamp',
      seoDescription: 'Editable product metadata for the commerce admin.',
      digitalDelivery: false,
      featured: true,
      popularity: 10,
      variants: [
        { label: 'Finish', option: 'Brass', priceCents: 12000, stock: 3 },
        { label: 'Finish', option: 'Black', priceCents: 12500, stock: 5 },
      ],
      images: [
        { url: '/demo/lamp.jpg', altText: 'Lamp on a desk', sortOrder: 0 },
      ],
    });

    expect(product.stock).toBe(8);
    expect(product.variants).toHaveLength(2);

    const updated = await updateStoreProduct(product.id, {
      status: 'active',
      priceCents: 13000,
      variants: [
        { label: 'Finish', option: 'Walnut', priceCents: 13000, stock: 7 },
      ],
      images: [
        { url: '/demo/lamp-walnut.jpg', altText: 'Walnut lamp', sortOrder: 0 },
        { url: '/demo/lamp-detail.jpg', altText: 'Lamp detail', sortOrder: 1 },
      ],
    });

    expect(updated.status).toBe('active');
    expect(updated.stock).toBe(7);
    expect(updated.variants).toEqual([
      expect.objectContaining({ option: 'Walnut', priceCents: 13000, stock: 7 }),
    ]);

    const storedImages = await db
      .select()
      .from(schema.storeProductImages)
      .where(eq(schema.storeProductImages.productId, product.id));
    expect(storedImages.map((image) => image.altText).sort()).toEqual([
      'Lamp detail',
      'Walnut lamp',
    ]);
  });

  it('imports and exports product CSV rows', async () => {
    const dryRun = await importProductsCsv(
      [
        'slug,name,categorySlug,priceCents,stockQuantity,status',
        'csv-mug,CSV Mug,home,2400,12,active',
      ].join('\n'),
      { dryRun: true },
    );
    expect(dryRun).toEqual({ created: 0, updated: 0, skipped: 0, validRows: 1, errors: [] });

    const imported = await importProductsCsv(
      [
        'slug,name,categorySlug,priceCents,stockQuantity,status',
        'csv-mug,CSV Mug,home,2400,12,active',
      ].join('\n'),
    );
    expect(imported.created).toBe(1);

    const csv = await exportProductsCsv();
    expect(csv).toContain('csv-mug,CSV Mug,home,2400,12,active');
  });

  it('creates coupons, changes order status, and builds invoices', async () => {
    await createStoreProduct({
      slug: 'invoice-lamp',
      categorySlug: 'home',
      name: 'Invoice lamp',
      description: 'Invoice test product.',
      priceCents: 8000,
      status: 'active',
      badges: [],
      imageTone: 'from-primary/20 to-secondary/20',
      seoTitle: 'Invoice lamp',
      seoDescription: 'Invoice test product.',
      digitalDelivery: false,
      featured: false,
      popularity: 5,
      variants: [{ label: 'Finish', option: 'Brass', priceCents: 8000, stock: 4 }],
      images: [],
    });

    const coupon = await createStoreCoupon({
      code: 'SHIPFREE',
      type: 'shipping',
      value: 900,
      minOrderCents: 1000,
      maxUses: 50,
      startsAt: '2026-01-01T00:00:00.000Z',
      endsAt: '2026-12-31T23:59:59.000Z',
      active: true,
    });
    expect(coupon.code).toBe('SHIPFREE');

    const order = await createDemoOrder({
      lines: [{ productSlug: 'invoice-lamp', quantity: 1 }],
      couponCode: 'SHIPFREE',
      customer: { email: 'buyer@example.com', name: 'Buyer Example' },
      shipping: { line1: '10 Market Street', city: 'Bath', country: 'GB', postalCode: 'BA1 1AA' },
    });
    expect(sendEmail).toHaveBeenCalledWith(expect.objectContaining({
      to: 'buyer@example.com',
      subject: expect.stringContaining('receipt'),
    }));

    const status = await updateStoreOrderStatus(order.id, 'shipped', 'Tracking label created');
    expect(status.status).toBe('shipped');
    expect(status.events.at(-1)?.label).toBe('Tracking label created');

    const invoice = await buildOrderInvoice(order.id);
    expect(invoice.orderNumber).toMatch(/^VEL-/);
    expect(invoice.lines).toEqual([
      expect.objectContaining({ productName: 'Invoice lamp', quantity: 1 }),
    ]);
    expect(invoice.totals.totalCents).toBeGreaterThan(0);

    const invoiceRoute = await import('@/app/api/store/orders/[id]/invoice/route');
    const response = await invoiceRoute.GET(
      new NextRequest(
        `http://localhost/api/store/orders/${order.id}/invoice?orderAccessToken=${encodeURIComponent(order.orderAccessToken)}`,
      ),
      { params: Promise.resolve({ id: order.id }) },
    );
    const pdfBytes = Buffer.from(await response.arrayBuffer());
    expect(response.headers.get('content-type')).toBe('application/pdf');
    expect(pdfBytes.subarray(0, 4).toString('utf8')).toBe('%PDF');

    const [usedCoupon] = await db
      .select()
      .from(schema.storeCoupons)
      .where(eq(schema.storeCoupons.code, 'SHIPFREE'))
      .limit(1);
    expect(usedCoupon?.usedCount).toBe(1);
  });

  it('rejects exhausted coupons during order creation', async () => {
    await createStoreProduct({
      slug: 'limited-coupon-lamp',
      categorySlug: 'home',
      name: 'Limited coupon lamp',
      description: 'Coupon limit test product.',
      priceCents: 8000,
      status: 'active',
      badges: [],
      imageTone: 'from-primary/20 to-secondary/20',
      seoTitle: 'Limited coupon lamp',
      seoDescription: 'Coupon limit test product.',
      digitalDelivery: false,
      featured: false,
      popularity: 5,
      variants: [{ label: 'Finish', option: 'Brass', priceCents: 8000, stock: 4 }],
      images: [],
    });
    await createStoreCoupon({
      code: 'ONCE',
      type: 'percent',
      value: 10,
      minOrderCents: 1000,
      maxUses: 1,
      startsAt: '2026-01-01T00:00:00.000Z',
      endsAt: '2026-12-31T23:59:59.000Z',
      active: true,
    });

    const input = {
      lines: [{ productSlug: 'limited-coupon-lamp', quantity: 1 }],
      couponCode: 'ONCE',
      customer: { email: 'buyer@example.com', name: 'Buyer Example' },
      shipping: { line1: '10 Market Street', city: 'Bath', country: 'GB', postalCode: 'BA1 1AA' },
    };
    await createDemoOrder(input);
    await expect(createDemoOrder(input)).rejects.toMatchObject({
      details: [{ field: 'couponCode', message: 'Coupon is invalid, expired, or exhausted' }],
    });
  });

  it('creates Stripe checkout sessions and finalises paid store orders once', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_store_checkout';
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_store_checkout';
    await createStoreProduct({
      slug: 'stripe-lamp',
      categorySlug: 'home',
      name: 'Stripe lamp',
      description: 'Stripe checkout test product.',
      priceCents: 10000,
      status: 'active',
      badges: [],
      imageTone: 'from-primary/20 to-secondary/20',
      seoTitle: 'Stripe lamp',
      seoDescription: 'Stripe checkout test product.',
      digitalDelivery: false,
      featured: false,
      popularity: 5,
      variants: [{ label: 'Finish', option: 'Brass', priceCents: 10000, stock: 4 }],
      images: [],
    });

    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'cs_test_123', url: 'https://checkout.stripe.test/session' }),
    });
    vi.stubGlobal('fetch', fetchMock);

    const checkout = await createCheckoutOrder({
      lines: [{ productSlug: 'stripe-lamp', quantity: 2 }],
      customer: { email: 'buyer@example.com', name: 'Buyer Example' },
      shipping: { line1: '10 Market Street', city: 'Bath', country: 'GB', postalCode: 'BA1 1AA' },
    });

    expect(checkout).toMatchObject({
      id: expect.stringMatching(/^ord_/),
      status: 'pending_payment',
      checkoutUrl: 'https://checkout.stripe.test/session',
      orderAccessToken: expect.stringMatching(/^[A-Za-z0-9_-]{32,}$/),
      demo: false,
    });
    const requestBody = fetchMock.mock.calls[0]?.[1]?.body as URLSearchParams;
    expect(requestBody.get('mode')).toBe('payment');
    expect(requestBody.get('metadata[storeOrderId]')).toBe(checkout.id);
    expect(requestBody.get('success_url')).toContain('orderAccessToken=');
    expect(vi.mocked(sendEmail).mock.calls.at(-1)?.[0]?.html).toContain('orderAccessToken=');

    const [reservedVariant] = await db.select().from(schema.storeProductVariants).limit(1);
    expect(reservedVariant?.stock).toBe(2);

    await markStoreOrderPaid(checkout.id, {
      stripeCheckoutSessionId: 'cs_test_123',
      stripePaymentIntentId: 'pi_test_123',
    });
    await markStoreOrderPaid(checkout.id, {
      stripeCheckoutSessionId: 'cs_test_123',
      stripePaymentIntentId: 'pi_test_123',
    });

    const [variant] = await db.select().from(schema.storeProductVariants).limit(1);
    expect(variant?.stock).toBe(2);

    const paidOrder = await buildOrderInvoice(checkout.id);
    expect(paidOrder.lines[0]?.quantity).toBe(2);
  });

  it('requires a Stripe webhook secret before live checkout sessions', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_store_checkout';
    process.env.STRIPE_WEBHOOK_SECRET = '';
    await createStoreProduct({
      slug: 'missing-webhook-lamp',
      categorySlug: 'home',
      name: 'Missing webhook lamp',
      description: 'Stripe config failure test product.',
      priceCents: 10000,
      status: 'active',
      badges: [],
      imageTone: 'from-primary/20 to-secondary/20',
      seoTitle: 'Missing webhook lamp',
      seoDescription: 'Stripe config failure test product.',
      digitalDelivery: false,
      featured: false,
      popularity: 5,
      variants: [{ label: 'Finish', option: 'Brass', priceCents: 10000, stock: 4 }],
      images: [],
    });

    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    await expect(createCheckoutOrder({
      lines: [{ productSlug: 'missing-webhook-lamp', quantity: 1 }],
      customer: { email: 'buyer@example.com', name: 'Buyer Example' },
      shipping: { line1: '10 Market Street', city: 'Bath', country: 'GB', postalCode: 'BA1 1AA' },
    })).rejects.toMatchObject({
      code: 'STRIPE_CONFIG_ERROR',
      statusCode: 500,
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('allows legacy Stripe success redirects with only the checkout session id', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_store_checkout';
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_store_checkout';
    await createStoreProduct({
      slug: 'legacy-success-lamp',
      categorySlug: 'home',
      name: 'Legacy success lamp',
      description: 'Stripe redirect compatibility test product.',
      priceCents: 10000,
      status: 'active',
      badges: [],
      imageTone: 'from-primary/20 to-secondary/20',
      seoTitle: 'Legacy success lamp',
      seoDescription: 'Stripe redirect compatibility test product.',
      digitalDelivery: false,
      featured: false,
      popularity: 5,
      variants: [{ label: 'Finish', option: 'Brass', priceCents: 10000, stock: 4 }],
      images: [],
    });

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ id: 'cs_legacy_success', url: 'https://checkout.stripe.test/session' }),
    }));

    const checkout = await createCheckoutOrder({
      lines: [{ productSlug: 'legacy-success-lamp', quantity: 1 }],
      customer: { email: 'buyer@example.com', name: 'Buyer Example' },
      shipping: { line1: '10 Market Street', city: 'Bath', country: 'GB', postalCode: 'BA1 1AA' },
    });

    await expect(getCheckoutSuccessOrder(checkout.id, {
      stripeCheckoutSessionId: 'cs_legacy_success',
    })).resolves.toMatchObject({ id: checkout.id });
    await expect(getCheckoutSuccessOrder(checkout.id, {
      stripeCheckoutSessionId: 'cs_wrong',
    })).resolves.toBeNull();
  });

  it('only returns public order details with the order access token', async () => {
    await createStoreProduct({
      slug: 'token-lamp',
      categorySlug: 'home',
      name: 'Token lamp',
      description: 'Order token test product.',
      priceCents: 8400,
      status: 'active',
      badges: [],
      imageTone: 'from-primary/20 to-secondary/20',
      seoTitle: 'Token lamp',
      seoDescription: 'Order token test product.',
      digitalDelivery: false,
      featured: false,
      popularity: 5,
      variants: [{ label: 'Finish', option: 'Cream', priceCents: 8400, stock: 4 }],
      images: [],
    });

    const order = await createDemoOrder({
      lines: [{ productSlug: 'token-lamp', quantity: 1 }],
      customer: { email: 'buyer@example.com', name: 'Buyer Example' },
      shipping: { line1: '10 Market Street', city: 'Bath', country: 'GB', postalCode: 'BA1 1AA' },
    });

    await expect(import('@/lib/commerce/service').then((service) => (
      service.getPublicOrder(order.id, 'wrong-token')
    ))).resolves.toBeNull();

    const authorized = await import('@/lib/commerce/service').then((service) => (
      service.getPublicOrder(order.id, order.orderAccessToken)
    ));
    expect(authorized?.id).toBe(order.id);
  });

  it('releases reserved stock when Stripe Checkout creation throws', async () => {
    process.env.STRIPE_SECRET_KEY = 'sk_test_store_checkout';
    process.env.STRIPE_WEBHOOK_SECRET = 'whsec_store_checkout';
    await createStoreProduct({
      slug: 'stripe-failure-lamp',
      categorySlug: 'home',
      name: 'Stripe failure lamp',
      description: 'Stripe checkout failure test product.',
      priceCents: 10000,
      status: 'active',
      badges: [],
      imageTone: 'from-primary/20 to-secondary/20',
      seoTitle: 'Stripe failure lamp',
      seoDescription: 'Stripe checkout failure test product.',
      digitalDelivery: false,
      featured: false,
      popularity: 5,
      variants: [{ label: 'Finish', option: 'Brass', priceCents: 10000, stock: 4 }],
      images: [],
    });

    vi.stubGlobal('fetch', vi.fn().mockRejectedValue(new Error('network down')));

    await expect(createCheckoutOrder({
      lines: [{ productSlug: 'stripe-failure-lamp', quantity: 2 }],
      customer: { email: 'buyer@example.com', name: 'Buyer Example' },
      shipping: { line1: '10 Market Street', city: 'Bath', country: 'GB', postalCode: 'BA1 1AA' },
    })).rejects.toMatchObject({ code: 'STRIPE_ERROR' });

    const [variant] = await db
      .select()
      .from(schema.storeProductVariants)
      .limit(1);
    expect(variant?.stock).toBe(4);
  });
});
