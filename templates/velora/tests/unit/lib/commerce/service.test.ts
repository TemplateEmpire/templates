import { describe, expect, it } from 'vitest';
import {
  createDemoOrder,
  getRelatedProducts,
  listProducts,
  quoteCart,
  validateCoupon,
} from '@/lib/commerce/service';

describe('commerce service', () => {
  it('filters, searches, and sorts active products', async () => {
    const home = await listProducts({ category: 'home', sort: 'price_desc' });
    expect(home.map((product) => product.slug)).toEqual([
      'glass-desk-lamp',
      'ceramic-pour-over-set',
      'slow-mornings-recipe-book',
    ]);

    const search = await listProducts({ query: 'digital' });
    expect(search).toHaveLength(1);
    expect(search[0]?.slug).toBe('slow-mornings-recipe-book');
  });

  it('quotes carts with coupons, shipping, and tax', async () => {
    const quote = await quoteCart({
      lines: [
        { productSlug: 'merino-travel-wrap', quantity: 1 },
        { productSlug: 'linen-market-tote', quantity: 1 },
      ],
      couponCode: 'VELORA10',
    });

    expect(quote.subtotalCents).toBe(17000);
    expect(quote.discountCents).toBe(1700);
    expect(quote.shippingCents).toBe(0);
    expect(quote.taxCents).toBe(1262);
    expect(quote.totalCents).toBe(16562);
  });

  it('rejects unknown or under-threshold coupons', async () => {
    await expect(validateCoupon('NOPE', 20000)).resolves.toBeNull();
    await expect(validateCoupon('VELORA10', 1000)).resolves.toBeNull();
    await expect(validateCoupon('VELORA10', 8000)).resolves.toMatchObject({ code: 'VELORA10' });
  });

  it('returns related products and creates demo orders', async () => {
    expect((await getRelatedProducts('merino-travel-wrap')).map((product) => product.slug)).toEqual([
      'structured-wool-cap',
      'linen-market-tote',
    ]);

    const order = await createDemoOrder({
      lines: [{ productSlug: 'ceramic-pour-over-set', quantity: 1 }],
      customer: { email: 'buyer@example.com', name: 'Buyer Example' },
      shipping: { line1: '10 Market Street', city: 'Bath', country: 'GB', postalCode: 'BA1 1AA' },
    });

    expect(order.id).toMatch(/^ord_/);
    expect(order.status).toBe('processing');
    expect(order.events.map((event) => event.label)).toEqual([
      'Order created',
      'Receipt email queued',
    ]);
  });
});

