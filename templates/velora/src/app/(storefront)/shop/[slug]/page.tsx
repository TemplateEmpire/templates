import Image from 'next/image';
import { notFound } from 'next/navigation';
import { ProductCard } from '@/components/commerce/product-card';
import { RecentlyViewedProducts } from '@/components/commerce/recently-viewed-products';
import { ReviewForm } from '@/components/commerce/review-form';
import { StoreShell } from '@/components/commerce/store-shell';
import { VariantPicker } from '@/components/commerce/variant-picker';
import { Badge } from '@/components/ui/badge';
import { formatMoney } from '@/lib/commerce/catalog';
import { getProduct, getRelatedProducts, getReviews, listProducts } from '@/lib/commerce/service';

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = await getProduct(slug);
  if (!product) notFound();
  const [related, reviews, products] = await Promise.all([
    getRelatedProducts(slug),
    getReviews(slug),
    listProducts(),
  ]);

  return (
    <StoreShell>
      <section className="mx-auto grid max-w-7xl gap-10 px-6 py-10 lg:grid-cols-[minmax(0,1fr)_420px]">
        <div className={`relative min-h-[560px] overflow-hidden rounded-lg bg-gradient-to-br ${product.imageTone} p-8`}>
          {product.imageUrl && (
            <Image
              src={product.imageUrl}
              alt={product.imageAlt ?? product.name}
              fill
              sizes="(min-width: 1024px) 60vw, 100vw"
              className="object-cover"
              priority
              unoptimized
            />
          )}
          <div className="relative flex flex-wrap gap-2">
            {product.badges.map((badge) => (
              <Badge key={badge} className="bg-background text-foreground">{badge.replace('_', ' ')}</Badge>
            ))}
            {product.digitalDelivery && <Badge variant="secondary">Digital delivery</Badge>}
          </div>
        </div>
        <aside className="space-y-6">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-primary">{product.categorySlug}</p>
            <h1 className="mt-3 font-display text-5xl font-semibold">{product.name}</h1>
            <p className="mt-4 text-lg leading-8 text-muted-foreground">{product.description}</p>
          </div>
          <div className="rounded-lg border border-border bg-card p-5">
            <p className="font-display text-4xl font-semibold">{formatMoney(product.priceCents)}</p>
            <p className="mt-2 text-sm text-muted-foreground">
              {product.stock <= 10 ? `${product.stock} left - low stock` : `${product.stock} in stock`}
            </p>
            <VariantPicker productSlug={product.slug} variants={product.variants} />
          </div>
          <section className="rounded-lg border border-border bg-card p-5">
            <h2 className="font-display text-2xl font-semibold">Reviews</h2>
            <div className="mt-4 space-y-3">
              {reviews.map((review) => (
                <blockquote key={review.id} className="rounded-md bg-muted p-4 text-sm leading-6">
                  <span className="font-semibold">{review.rating}/5 · {review.author}</span>
                  <p className="mt-2">{review.body}</p>
                </blockquote>
              ))}
            </div>
            <ReviewForm productSlug={product.slug} />
          </section>
        </aside>
      </section>
      <section className="mx-auto max-w-7xl px-6 pb-14">
        <h2 className="font-display text-3xl font-semibold">Related products</h2>
        <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => <ProductCard key={item.id} product={item} />)}
        </div>
      </section>
      <RecentlyViewedProducts key={product.slug} currentProduct={product} products={products} />
    </StoreShell>
  );
}

