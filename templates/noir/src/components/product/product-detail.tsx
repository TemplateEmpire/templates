import Link from "next/link";
import type { Product } from "@/lib/catalog";
import { products } from "@/lib/catalog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { AtelierStage } from "@/components/visual/atelier-stage";

export function ProductDetail({ product }: { product: Product }) {
  const related = products.filter((candidate) => candidate.slug !== product.slug).slice(0, 3);
  const serviceMoments = [
    {
      label: "Delivery",
      value: "48 hours",
      copy: "Order before 2pm and it leaves the same day, fully tracked.",
    },
    {
      label: "Fit support",
      value: "Size guide",
      copy: "Measurements in centimetres, and a stylist if you are unsure.",
    },
    {
      label: "Packaging",
      value: "Gift box",
      copy: "A rigid box, tissue and a care card, with no extra charge.",
    },
  ];

  return (
    <div className="space-y-16 lg:space-y-20">
      <section className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-start">
        <div className="order-2 space-y-5 lg:order-1">
          <div className="relative">
            <AtelierStage tone={product.tone} label={product.eyebrow} title={product.category} className="min-h-[30rem] lg:min-h-[42rem]" />
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {serviceMoments.map((moment) => (
              <div key={moment.label} className="cut-panel p-5">
                <p className="eyebrow mb-3">{moment.label}</p>
                <p className="font-display text-[1.9rem] leading-none text-foreground">{moment.value}</p>
                <p className="mt-3 text-sm leading-6 text-muted-foreground">{moment.copy}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="order-1 space-y-8 lg:order-2">
          <div className="space-y-4">
            <Badge>{product.capsule}</Badge>
            <p className="eyebrow">{product.category}</p>
            <h1 className="section-title">{product.name}</h1>
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-primary">{product.price}</p>
            <p className="text-base leading-8 text-muted-foreground">{product.description}</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {product.notes.map((note) => (
              <div key={note} className="cut-panel p-4 text-sm leading-7 text-muted-foreground">{note}</div>
            ))}
            <div className="cut-panel p-4 text-sm leading-7 text-muted-foreground">
              True to size. Between sizes, take the smaller one.
            </div>
            <div className="cut-panel p-4 text-sm leading-7 text-muted-foreground">
              Free returns within 14 days if it is not right.
            </div>
          </div>
          <div className="cut-panel p-6">
            <p className="eyebrow mb-5">Details</p>
            <div className="space-y-3 text-sm leading-7 text-muted-foreground">
              {product.highlights.map((highlight, index) => (
                <div key={highlight} className="flex items-center justify-between gap-4 border-b border-border pb-3">
                  <span>{highlight}</span>
                  <span className="text-primary">0{index + 1}</span>
                </div>
              ))}
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild size="lg">
              <Link href="/checkout/" prefetch={false}>
                Add to bag
              </Link>
            </Button>
            <Button asChild size="lg" variant="secondary">
              <Link href="/contact/" prefetch={false}>Ask a question</Link>
            </Button>
          </div>
        </div>
      </section>
      <section className="space-y-8 border-t border-border pt-10">
        <div className="space-y-4">
          <p className="eyebrow">Wear it with</p>
          <h2 className="section-title">The rest of the collection.</h2>
        </div>
        <div className="grid gap-5 lg:grid-cols-3">
          {related.map((item, index) => (
            <Reveal key={item.slug} delay={0.08 * index}>
              <Link href={`/collection/${item.slug}`} prefetch={false} className="block cut-panel p-4 transition-transform duration-[var(--duration-fast)] hover:-translate-y-1">
                <AtelierStage tone={item.tone} compact className="mb-4" />
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="eyebrow mb-2">{item.category}</p>
                    <h3 className="font-display text-[1.8rem] leading-none">{item.name}</h3>
                  </div>
                  <span className="text-[11px] uppercase tracking-[0.28em] text-primary">{item.price}</span>
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </section>
    </div>
  );
}
