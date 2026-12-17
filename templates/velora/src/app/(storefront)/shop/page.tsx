import Link from 'next/link';
import { ProductCard } from '@/components/commerce/product-card';
import { StoreShell } from '@/components/commerce/store-shell';
import { Button } from '@/components/ui/button';
import { listCategories, listProducts } from '@/lib/commerce/service';

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sort?: string; category?: string }>;
}) {
  const params = await searchParams;
  const [products, categories] = await Promise.all([
    listProducts({
      query: params.q,
      category: params.category,
      sort: params.sort as never,
    }),
    listCategories(),
  ]);

  return (
      <StoreShell>
        <section className="mx-auto max-w-7xl px-6 py-10">
          <div className="grid gap-8 lg:grid-cols-[240px_minmax(0,1fr)]">
            <aside className="space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Shop</p>
                <h1 className="mt-2 font-display text-4xl font-semibold">The whole collection</h1>
              </div>
              <div className="rounded-lg border border-border bg-card p-4">
                <p className="text-sm font-semibold">Categories</p>
                <div className="mt-3 space-y-2">
                  <Button asChild variant={!params.category ? 'default' : 'outline'} className="w-full justify-start">
                    <Link href="/shop">All products</Link>
                  </Button>
                  {categories.map((category) => (
                    <Button
                      key={category.slug}
                      asChild
                      variant={params.category === category.slug ? 'default' : 'outline'}
                      className="w-full justify-start"
                    >
                      <Link href={`/shop?category=${category.slug}`}>{category.name} ({category.productCount})</Link>
                    </Button>
                  ))}
                </div>
              </div>
              <div className="rounded-lg border border-border bg-card p-4 text-sm leading-6 text-muted-foreground">
                Orders over $150 ship free. If something is not right, you have 30 days to send it back.
              </div>
            </aside>

            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <p className="text-sm text-muted-foreground">{products.length} {products.length === 1 ? 'product' : 'products'}</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    ['Newest', 'newest'],
                    ['Price low', 'price_asc'],
                    ['Price high', 'price_desc'],
                    ['Popular', 'popularity'],
                  ].map(([label, sort]) => (
                    <Button key={sort} asChild variant={params.sort === sort ? 'default' : 'outline'} size="sm">
                      <Link href={`/shop?${new URLSearchParams({ ...(params.category ? { category: params.category } : {}), sort: sort ?? 'newest' })}`}>{label}</Link>
                    </Button>
                  ))}
                </div>
              </div>
              <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                {products.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </div>
        </section>
      </StoreShell>
  );
}

