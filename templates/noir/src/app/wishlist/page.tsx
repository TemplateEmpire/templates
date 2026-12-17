import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/lib/catalog";
import { SiteShell } from "@/components/layout/site-shell";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Wishlist",
  description: "Your saved Noir pieces. Review, compare, and move items to your bag when ready.",
};

export default function WishlistPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <Reveal as="div" className="mb-8 space-y-4">
            <p className="eyebrow">Saved pieces</p>
            <h1 className="section-title">Your wishlist keeps every saved piece in one clean view.</h1>
            <p className="max-w-2xl text-base leading-8 text-muted-foreground">
              Review materials, compare pricing, and move items to your bag when you are ready.
              Wishlisted pieces stay saved to your account across devices.
            </p>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((product, i) => (
              <Reveal key={product.slug} delay={0.1 * (i + 1)}>
                <article className="cut-panel overflow-hidden">
                  <AtelierStage tone={product.tone} compact className="min-h-[16rem] border-0 border-b border-border" />
                  <div className="p-5">
                    <p className="eyebrow mb-2">{product.capsule}</p>
                    <h2 className="font-display text-xl text-foreground">{product.name}</h2>
                    <p className="mt-2 text-sm text-muted-foreground">{product.price}</p>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      <Button asChild size="sm"><Link href={`/collection/${product.slug}`}>View</Link></Button>
                      <Button size="sm" variant="secondary">Add to bag</Button>
                    </div>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
