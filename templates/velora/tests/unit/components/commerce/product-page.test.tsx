// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import type { Product } from '@/lib/commerce/catalog';

const product: Product = {
  id: 'prod-current',
  slug: 'current-product',
  name: 'Current product',
  categorySlug: 'home',
  description: 'The product being viewed.',
  priceCents: 12000,
  stock: 8,
  status: 'active',
  badges: ['featured'],
  imageTone: 'from-primary/20 to-secondary/20',
  seoTitle: 'Current product',
  seoDescription: 'Current product SEO.',
  variants: [{ id: 'var-current', label: 'Finish', option: 'Brass', priceCents: 12000, stock: 8 }],
  digitalDelivery: false,
  featured: true,
  popularity: 10,
  createdAt: '2026-05-01T10:00:00.000Z',
};

const relatedProduct: Product = {
  ...product,
  id: 'prod-related',
  slug: 'related-product',
  name: 'Related product',
};

vi.mock('@/lib/commerce/service', () => ({
  getProduct: vi.fn(async () => product),
  getRelatedProducts: vi.fn(async () => [relatedProduct]),
  getReviews: vi.fn(async () => []),
  listProducts: vi.fn(async () => [product, relatedProduct]),
}));

vi.mock('@/hooks/use-auth', () => ({
  useAuth: () => ({
    fetchWithAuth: vi.fn(),
    isAuthenticated: false,
  }),
}));

describe('storefront product page', () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('renders a recently viewed products shelf on product detail pages', async () => {
    const ProductPage = (await import('@/app/(storefront)/shop/[slug]/page')).default;
    const ui = await ProductPage({ params: Promise.resolve({ slug: product.slug }) });

    render(ui);

    expect(screen.getByRole('heading', { name: 'Recently viewed' })).toBeInTheDocument();
  });
});
