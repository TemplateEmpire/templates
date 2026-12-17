import { notFound } from 'next/navigation';
import { ProductCard } from '@/components/commerce/product-card';
import { StoreShell } from '@/components/commerce/store-shell';
import { getCategory, listProducts } from '@/lib/commerce/service';

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const category = await getCategory(slug);
  if (!category) notFound();
  const products = await listProducts({ category: slug });

  return (
    <StoreShell>
      <section className="mx-auto max-w-7xl px-6 py-10">
        <p className="text-sm font-semibold uppercase tracking-wide text-primary">Category</p>
        <h1 className="mt-3 font-display text-5xl font-semibold">{category.name}</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-muted-foreground">{category.description}</p>
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      </section>
    </StoreShell>
  );
}

