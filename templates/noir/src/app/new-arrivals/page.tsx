import type { Metadata } from "next";
import Link from "next/link";
import { products } from "@/lib/catalog";
import { SiteShell } from "@/components/layout/site-shell";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "New Arrivals",
  description: "The latest additions to the Noir collection. Shop new drop pieces before they sell out.",
};

export default function NewArrivalsPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <Reveal as="div" className="mb-10 grid gap-6 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="max-w-2xl space-y-4">
              <p className="eyebrow">Spring 26 / New drop</p>
              <h1 className="section-title">Just arrived. Shop the newest pieces from Noir.</h1>
              <p className="text-base leading-8 text-muted-foreground">
                New arrivals are released in small drops. Once a size sells out, it does not restock.
                Priority access is available to VIP members 24 hours before public release.
              </p>
            </div>
            <Button asChild variant="secondary" size="sm">
              <Link href="/vip/">Join VIP for early access</Link>
            </Button>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product, i) => (
              <Reveal key={product.slug} delay={0.1 * (i + 1)}>
                <Link href={`/collection/${product.slug}`} className="cut-panel group block overflow-hidden transition-colors hover:border-primary/30">
                  <AtelierStage tone={product.tone} compact className="min-h-[18rem] border-0 border-b border-border" />
                  <div className="p-4">
                    <p className="eyebrow mb-1">{product.category}</p>
                    <h2 className="font-display text-lg text-foreground transition-colors group-hover:text-primary">{product.name}</h2>
                    <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{product.price}</p>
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
