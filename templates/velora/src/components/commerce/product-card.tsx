import Link from 'next/link';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { WishlistButton } from '@/components/commerce/wishlist-button';
import { formatMoney, type Product } from '@/lib/commerce/catalog';

export function ProductCard({ product }: { product: Product }) {
  return (
    <article className="group overflow-hidden rounded-lg border border-border bg-card shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
      <Link
        href={`/shop/${product.slug}`}
        aria-label={[product.name, ...product.badges.map((badge) => badge.replace('_', ' '))].join(', ')}
        className="block"
      >
        <div className={`relative flex aspect-[4/3] items-end overflow-hidden bg-gradient-to-br ${product.imageTone} p-4`}>
          {product.imageUrl && (
            <Image
              src={product.imageUrl}
              alt={product.imageAlt ?? product.name}
              fill
              sizes="(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"
              className="object-cover transition duration-300 group-hover:scale-105"
              loading="lazy"
              unoptimized
            />
          )}
          <div className="relative flex flex-wrap gap-2">
            {product.badges.map((badge) => (
              <Badge key={badge} variant="secondary" className="bg-background/90 text-foreground">
                {badge.replace('_', ' ')}
              </Badge>
            ))}
          </div>
        </div>
      </Link>
      <div className="space-y-4 p-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            {product.categorySlug}
          </p>
          <h2 className="mt-2 font-display text-xl font-semibold">
            <Link href={`/shop/${product.slug}`}>{product.name}</Link>
          </h2>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{product.description}</p>
        </div>
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="font-display text-2xl font-semibold">{formatMoney(product.priceCents)}</p>
            <p className="text-xs text-muted-foreground">
              {product.stock <= 10 ? `${product.stock} left` : `${product.stock} in stock`}
            </p>
          </div>
          <div className="flex gap-2">
            <WishlistButton productSlug={product.slug} />
            <Button asChild variant="outline">
              <Link href={`/shop/${product.slug}`}>View</Link>
            </Button>
            <Button asChild>
              <Link href={`/cart?add=${product.slug}`}>Add</Link>
            </Button>
          </div>
        </div>
      </div>
    </article>
  );
}

