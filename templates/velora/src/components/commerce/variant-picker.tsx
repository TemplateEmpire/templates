'use client';

import Link from 'next/link';
import { useState } from 'react';
import { WishlistButton } from '@/components/commerce/wishlist-button';
import { Button } from '@/components/ui/button';
import { formatMoney, type ProductVariant } from '@/lib/commerce/catalog';

/** Lets the shopper choose a size, colour or format before adding the product to the cart. */
export function VariantPicker({ productSlug, variants }: { productSlug: string; variants: ProductVariant[] }) {
  const firstAvailable = variants.find((variant) => variant.stock > 0) ?? variants[0];
  const [selectedId, setSelectedId] = useState(firstAvailable?.id);
  const selected = variants.find((variant) => variant.id === selectedId);
  const soldOut = !selected || selected.stock <= 0;
  const cartHref = `/cart?${new URLSearchParams({ add: productSlug, ...(selected ? { variant: selected.id } : {}) })}`;

  return (
    <>
      <fieldset className="mt-5 grid gap-3">
        <legend className="mb-2 text-sm font-medium">{variants[0]?.label ?? 'Options'}</legend>
        {variants.map((variant) => (
          <label
            key={variant.id}
            className="flex cursor-pointer items-center justify-between rounded-md border border-border p-3 has-[:checked]:border-primary has-[:checked]:bg-primary/5 has-[:disabled]:cursor-not-allowed has-[:disabled]:text-muted-foreground has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
          >
            <span className="flex items-center gap-3">
              <input
                type="radio"
                name="variant"
                value={variant.id}
                checked={variant.id === selectedId}
                disabled={variant.stock <= 0}
                onChange={() => setSelectedId(variant.id)}
                className="size-4 accent-primary"
              />
              {variant.option}
              {variant.stock <= 0 && <span className="text-sm">Sold out</span>}
            </span>
            <span className="font-semibold">{formatMoney(variant.priceCents)}</span>
          </label>
        ))}
      </fieldset>
      <div className="mt-5 grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto]">
        {soldOut ? (
          <Button size="lg" disabled>Sold out</Button>
        ) : (
          <Button asChild size="lg">
            <Link href={cartHref}>Add to cart</Link>
          </Button>
        )}
        <WishlistButton productSlug={productSlug} />
      </div>
    </>
  );
}
