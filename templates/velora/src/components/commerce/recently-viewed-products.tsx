'use client';

import { useEffect, useMemo, useState } from 'react';
import { ProductCard } from '@/components/commerce/product-card';
import type { Product } from '@/lib/commerce/catalog';

const STORAGE_KEY = 'velora:recently-viewed-products';
const STORED_LIMIT = 8;

function readStoredSlugs(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed)
      ? parsed.filter((slug): slug is string => typeof slug === 'string')
      : [];
  } catch {
    return [];
  }
}

export function RecentlyViewedProducts({
  currentProduct,
  products,
  limit = 4,
}: {
  currentProduct: Product;
  products: Product[];
  limit?: number;
}) {
  const [storedSlugs] = useState<string[]>(() => {
    if (typeof window === 'undefined') return [];
    return readStoredSlugs().filter((slug) => slug !== currentProduct.slug);
  });
  const productsBySlug = useMemo(
    () => new Map(products.map((product) => [product.slug, product])),
    [products],
  );

  useEffect(() => {
    const slugs = readStoredSlugs();
    const next = [
      currentProduct.slug,
      ...slugs.filter((slug) => slug !== currentProduct.slug),
    ].slice(0, STORED_LIMIT);
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  }, [currentProduct.slug]);

  const recentProducts = storedSlugs
    .map((slug) => productsBySlug.get(slug))
    .filter((product): product is Product => Boolean(product))
    .slice(0, limit);

  return (
    <section className="mx-auto max-w-7xl px-6 pb-14">
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-primary">
            For you
          </p>
          <h2 className="font-display text-3xl font-semibold">Recently viewed</h2>
        </div>
      </div>
      {recentProducts.length > 0 ? (
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {recentProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <p className="mt-4 rounded-lg border border-border bg-card p-5 text-sm text-muted-foreground">
          Products you view next will appear here for quick comparison.
        </p>
      )}
    </section>
  );
}
