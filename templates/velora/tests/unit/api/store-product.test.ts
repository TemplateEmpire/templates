// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/lib/commerce/service', () => ({
  getProduct: vi.fn().mockResolvedValue(null),
  getRelatedProducts: vi.fn(),
  getReviews: vi.fn(),
}));

describe('store product route', () => {
  it('answers 404 when the product does not exist', async () => {
    const { GET } = await import('@/app/api/store/products/[slug]/route');
    const response = await GET(new NextRequest('http://localhost/api/store/products/missing'), {
      params: Promise.resolve({ slug: 'missing' }),
    });
    expect(response.status).toBe(404);
  });
});
