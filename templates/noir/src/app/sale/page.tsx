import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/lib/catalog";
import { SiteShell } from "@/components/layout/site-shell";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = {
  title: "Private Sale",
  description: "Seasonal reductions on select Noir pieces. Limited stock, no restocks.",
};

/** 30 per cent off, rounded to the nearest ten dollars. */
function salePrice(price: string) {
  const full = Number(price.replace(/[^0-9.]/g, ""));
  return `$${(Math.round((full * 0.7) / 10) * 10).toLocaleString("en-US")}`;
}

export default function SalePage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <Reveal as="div" className="mb-10 max-w-2xl space-y-4">
            <Badge>Private sale</Badge>
            <h1 className="section-title">Last sizes, lower prices.</h1>
            <p className="text-base leading-8 text-muted-foreground">
              The last sizes from past seasons, reduced by 30 per cent. We do not remake them.
            </p>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.slice(0, 3).map((product, i) => (
              <Reveal key={product.slug} delay={0.1 * (i + 1)}>
                <Link href={`/collection/${product.slug}`} className="cut-panel group block overflow-hidden transition-colors hover:border-primary/30">
                  <AtelierStage tone={product.tone} compact className="min-h-[18rem] border-0 border-b border-border" />
                  <div className="p-5">
                    <p className="eyebrow mb-1">{product.category}</p>
                    <h2 className="font-display text-xl text-foreground transition-colors group-hover:text-primary">{product.name}</h2>
                    <div className="mt-2 flex items-center gap-3">
                      <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{salePrice(product.price)}</span>
                      <span className="text-[11px] uppercase tracking-[0.18em] text-muted-foreground line-through">
                        <span className="sr-only">Was </span>
                        {product.price}
                      </span>
                    </div>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
