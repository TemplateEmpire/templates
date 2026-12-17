import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/lib/catalog";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Product Catalogue",
  description: "Manage the Noir product catalogue: edit listings, update inventory, and publish new drops.",
};

const inventory = [
  { sku: "AER-OW-001", stock: 24, sizes: "XS-L", status: "Active" },
  { sku: "AER-DR-002", stock: 18, sizes: "XS-L", status: "Active" },
  { sku: "AER-TL-003", stock: 8, sizes: "S-L", status: "Low stock" },
  { sku: "AER-AC-004", stock: 42, sizes: "One Size", status: "Active" },
];

export default function ProductsPage() {
  return (
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <Reveal as="div" className="space-y-2">
              <p className="eyebrow">Dashboard / Products</p>
              <h1 className="section-title">Product Catalogue</h1>
            </Reveal>
            <div className="flex gap-3">
              <Button variant="secondary" size="sm">Export CSV</Button>
              <Button size="sm">Add product</Button>
            </div>
          </div>

          <div className="grid gap-4">
            {products.map((product, i) => (
              <Reveal key={product.slug} delay={0.08 * (i + 1)}>
                <div className="cut-panel grid gap-4 p-4 md:grid-cols-[10rem_1fr_auto] md:items-center">
                  <AtelierStage tone={product.tone} compact className="min-h-[10rem] md:min-h-[8rem]" />
                  <div className="space-y-1">
                    <p className="font-display text-lg text-foreground">{product.name}</p>
                    <p className="text-sm text-muted-foreground">{inventory[i]?.sku} / {product.category} / {product.capsule}</p>
                    <div className="flex flex-wrap gap-3 pt-1 text-[11px] uppercase tracking-[0.18em]">
                      <span className="text-foreground">{product.price}</span>
                      <span className="text-muted-foreground">Stock: {inventory[i]?.stock}</span>
                      <span className="text-muted-foreground">Sizes: {inventory[i]?.sizes}</span>
                      <span className={inventory[i]?.status === "Low stock" ? "text-[color:var(--brand-rose)]" : "text-primary"}>
                        {inventory[i]?.status}
                      </span>
                    </div>
                  </div>
                  <Button asChild variant="secondary" size="sm">
                    <Link href={`/collection/${product.slug}`}>Edit</Link>
                  </Button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
  );
}
