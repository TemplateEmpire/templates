import type { Metadata } from "next";
import Link from "next/link";
import { cartItems } from "@/lib/catalog";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/layout/site-shell";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";

const serviceNotes = [
  "Tracked delivery is included on this order.",
  "Everything arrives in a rigid gift box with a care card.",
  "Return anything unworn within 14 days.",
];

export const metadata: Metadata = {
  title: "Your Bag",
  description: "Review the pieces in your bag before proceeding to checkout.",
};

export default function CartPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:grid-cols-[1.05fr_0.95fr] lg:px-8">
          <div className="space-y-4">
            <p className="eyebrow">Your bag</p>
            <h1 className="section-title">Two pieces, ready when you are.</h1>
            <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
              We hold your bag for 24 hours. Sizes are not reserved until you check out.
            </p>
            <div className="space-y-5 pt-4">
              {cartItems.map((item, index) => (
                <Reveal key={item.name} delay={0.1 * (index + 1)} as="article" className="cut-panel grid gap-5 p-5 md:grid-cols-[13rem_1fr_auto] md:items-center">
                  <AtelierStage tone={item.tone} compact className="min-h-[14rem] md:min-h-[16rem]" />
                  <div>
                    <p className="eyebrow mb-2">{item.size}</p>
                    <h2 className="font-display text-[2rem] leading-none">{item.name}</h2>
                    <p className="mt-4 text-sm leading-7 text-muted-foreground">In stock. Leaves us the same day if you order before 2pm.</p>
                  </div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-primary">{item.price}</p>
                </Reveal>
              ))}
            </div>
          </div>
          <aside className="space-y-5">
            <Reveal delay={0.2}>
            <div className="cut-panel h-fit p-8 lg:sticky lg:top-28">
              <p className="eyebrow mb-4">Order summary</p>
              <div className="space-y-4 text-sm text-muted-foreground">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <span>Subtotal</span>
                  <span>$2,260</span>
                </div>
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <span>Delivery</span>
                  <span>Included</span>
                </div>
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <span>Gift box</span>
                  <span>Included</span>
                </div>
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.28em] text-primary">
                  <span>Estimated total</span>
                  <span>$2,260</span>
                </div>
              </div>
              <div className="mt-8 grid gap-3">
                <Button asChild size="lg"><Link href="/checkout/">Proceed to checkout</Link></Button>
                <Button size="lg" variant="secondary">Save bag</Button>
              </div>
            </div>
            </Reveal>
            <Reveal delay={0.3}>
            <div className="cut-panel p-6">
              <p className="eyebrow mb-4">Service notes</p>
              <div className="space-y-4">
                {serviceNotes.map((note) => (
                  <div key={note} className="border-t border-border pt-4">
                    <p className="text-sm leading-6 text-muted-foreground">{note}</p>
                  </div>
                ))}
              </div>
            </div>
            </Reveal>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}
