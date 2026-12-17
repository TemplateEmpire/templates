import { products } from "@/lib/catalog";
import { ProductCard } from "@/components/collection/product-card";
import { Reveal } from "@/components/motion/reveal";

export function CollectionGrid() {
  const categories = [...new Set(products.map((product) => product.category))];
  const collectionMetrics = [
    {
      label: "Pieces",
      value: products.length.toString().padStart(2, "0"),
      copy: "One coat, one dress, one suit and one bag.",
    },
    {
      label: "Delivery",
      value: "48h",
      copy: "Tracked delivery on every order.",
    },
    {
      label: "Season",
      value: "Spring",
      copy: "Released in March. No restocks once a size has gone.",
    },
  ];

  return (
    <div className="space-y-10">
      <div className="grid gap-6 lg:grid-cols-[0.84fr_1.16fr] lg:items-end">
        <div className="space-y-4">
          <p className="eyebrow">The collection</p>
          <h1 className="section-title">Spring 26, four pieces.</h1>
          <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
            Everything here was designed to be worn together. Open a piece for its fabric, measurements and care.
          </p>
        </div>
        <div className="cut-panel grid gap-4 p-6 md:grid-cols-3">
          {collectionMetrics.map((metric) => (
            <div key={metric.label} className="border-t border-border pt-4">
              <p className="eyebrow mb-3">{metric.label}</p>
              <p className="font-display text-[2rem] leading-none text-foreground">{metric.value}</p>
              <p className="mt-3 text-sm leading-6 text-muted-foreground">{metric.copy}</p>
            </div>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap gap-2 text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
        {categories.map((category) => (
          <span key={category} className="border border-border px-4 py-3">{category}</span>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2 xl:grid-cols-4">
        {products.map((product, index) => (
          <Reveal key={product.slug} delay={0.08 * index}>
            <ProductCard product={product} titleAs="h2" />
          </Reveal>
        ))}
      </div>
    </div>
  );
}
