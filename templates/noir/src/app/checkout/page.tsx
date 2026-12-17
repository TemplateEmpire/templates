import type { Metadata } from "next";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SiteShell } from "@/components/layout/site-shell";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";

const serviceNotes = [
  "You can change the address until the parcel leaves us.",
  "Save your bag and finish on another device.",
  "We email a tracking link as soon as it ships.",
];

export const metadata: Metadata = {
  title: "Checkout",
  description: "Complete your Noir order, with tracked delivery and free returns.",
};

export default function CheckoutPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:grid-cols-[1.06fr_0.94fr] lg:px-8">
          <div className="space-y-6">
            <div className="space-y-4">
              <p className="eyebrow">Checkout</p>
              <h1 className="section-title">Where should we send it?</h1>
              <p className="max-w-2xl text-sm leading-7 text-muted-foreground">
                Three short steps: delivery, payment, and a chance to check everything before you pay.
              </p>
            </div>
            <Reveal>
            <div className="grid gap-4 sm:grid-cols-3 text-[11px] uppercase tracking-[0.28em] text-muted-foreground">
              <div className="border border-primary px-4 py-3 text-primary transition-all duration-500">01 Shipping</div>
              <div className="border border-border px-4 py-3 transition-all duration-500">02 Payment</div>
              <div className="border border-border px-4 py-3 transition-all duration-500">03 Confirmation</div>
            </div>
            </Reveal>
            <Reveal delay={0.15}>
            <div className="cut-panel p-8 lg:p-10">
              <p className="eyebrow mb-6">Shipping details</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input placeholder="Full name" aria-label="Full name" />
                <Input placeholder="Email" type="email" aria-label="Email" />
                <Input placeholder="Address line 1" className="sm:col-span-2" aria-label="Address line 1" />
                <Input placeholder="City" aria-label="City" />
                <Input placeholder="Postal code" aria-label="Postal code" />
                <Input placeholder="Country" aria-label="Country" />
                <Input placeholder="Phone" aria-label="Phone" />
              </div>
              <div className="mt-6 grid gap-3 sm:flex sm:flex-row">
                <Button size="lg">Continue to payment</Button>
                <Button size="lg" variant="secondary">Save bag</Button>
              </div>
            </div>
            </Reveal>
            <div className="grid gap-4 md:grid-cols-3">
              {serviceNotes.map((note, index) => (
                <Reveal key={note} delay={0.1 * (index + 1)}>
                <div className="cut-panel p-5">
                  <p className="eyebrow mb-3">0{index + 1}</p>
                  <p className="text-sm leading-6 text-muted-foreground">{note}</p>
                </div>
                </Reveal>
              ))}
            </div>
          </div>
          <aside className="space-y-5 lg:sticky lg:top-28 lg:h-fit">
            <Reveal delay={0.2}>
            <div className="cut-panel overflow-hidden">
              <AtelierStage tone="obsidian" compact className="border-0 border-b border-border min-h-[18rem]" />
              <div className="p-8">
                <div className="space-y-4 border-b border-border pb-5 text-sm text-muted-foreground">
                  <div className="flex items-center justify-between"><span>Column Wool Coat</span><span>$1,480</span></div>
                  <div className="flex items-center justify-between"><span>Arc Mini Bag</span><span>$780</span></div>
                </div>
                <div className="space-y-4 pt-5 text-sm text-muted-foreground">
                  <div className="flex items-center justify-between"><span>Delivery</span><span>Included</span></div>
                  <div className="flex items-center justify-between"><span>Taxes</span><span>Calculated at confirmation</span></div>
                  <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.28em] text-primary"><span>Total</span><span>$2,260</span></div>
                </div>
              </div>
            </div>
            </Reveal>
            <Reveal delay={0.3}>
            <div className="cut-panel p-6">
              <p className="eyebrow mb-4">With every order</p>
              <div className="space-y-4 text-sm leading-6 text-muted-foreground">
                <p className="border-t border-border pt-4">A rigid gift box, a care card and tracked delivery.</p>
                <p className="border-t border-border pt-4">Free returns on anything unworn within 14 days.</p>
              </div>
            </div>
            </Reveal>
          </aside>
        </div>
      </section>
    </SiteShell>
  );
}
