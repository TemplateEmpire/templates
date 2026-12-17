// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';

describe('store API routes', () => {
  it('lists public products', async () => {
    const { GET } = await import('@/app/api/store/products/route');
    const request = new NextRequest('http://localhost/api/store/products?category=home&sort=price_desc');
    const response = await GET(request);
    const body = await response.json() as { data: { products: Array<{ slug: string }> } };

    expect(response.status).toBe(200);
    expect(body.data.products.map((product) => product.slug)).toEqual([
      'glass-desk-lamp',
      'ceramic-pour-over-set',
      'slow-mornings-recipe-book',
    ]);
  });

  it('quotes a guest cart', async () => {
    const { POST } = await import('@/app/api/store/cart/quote/route');
    const request = new NextRequest('http://localhost/api/store/cart/quote', {
      method: 'POST',
      body: JSON.stringify({
        lines: [{ productSlug: 'merino-travel-wrap', quantity: 1 }],
        couponCode: 'VELORA10',
      }),
    });

    const response = await POST(request);
    const body = await response.json() as { data: { totalCents: number; couponCode: string | null } };

    expect(response.status).toBe(200);
    expect(body.data.totalCents).toBeGreaterThan(0);
    expect(body.data.couponCode).toBe('VELORA10');
  });

  it('creates a demo checkout order', async () => {
    const { POST } = await import('@/app/api/store/checkout/route');
    const request = new NextRequest('http://localhost/api/store/checkout', {
      method: 'POST',
      body: JSON.stringify({
        lines: [{ productSlug: 'linen-market-tote', quantity: 2 }],
        customer: { email: 'buyer@example.com', name: 'Buyer Example' },
        shipping: { line1: '10 Market Street', city: 'Bath', country: 'GB', postalCode: 'BA1 1AA' },
      }),
    });

    const response = await POST(request);
    const body = await response.json() as { data: { id: string; invoice: { number: string } } };

    expect(response.status).toBe(201);
    expect(body.data.id).toMatch(/^ord_/);
    expect(body.data.invoice.number).toMatch(/^VEL-/);
  });
});

