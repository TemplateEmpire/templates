import { accountOrders } from "@/lib/catalog";
import { Reveal } from "@/components/motion/reveal";
import { AtelierStage } from "@/components/visual/atelier-stage";

export function AccountOverview() {
  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <Reveal as="div" className="cut-panel p-8 lg:p-10">
        <p className="eyebrow mb-4">My account</p>
        <h1 className="section-title">Good evening, Sophie.</h1>
        <div className="mt-8 grid gap-4 text-sm leading-7 text-muted-foreground">
          <div className="border-t border-border pt-4">
            <p className="eyebrow mb-2">Membership</p>
            <p>Atelier member. Early access to each new collection.</p>
          </div>
          <div className="border-t border-border pt-4">
            <p className="eyebrow mb-2">Saved pieces</p>
            <p>Column Wool Coat, Studio Tailored Suit, Arc Mini Bag</p>
          </div>
          <div className="border-t border-border pt-4">
            <p className="eyebrow mb-2">Next delivery</p>
            <p>30 March 2026, between 09:00 and 18:00</p>
          </div>
        </div>
      </Reveal>
      <div className="grid gap-6">
        <Reveal as="div">
          <AtelierStage tone="champagne" compact garment="suit" className="h-full" />
        </Reveal>
        <Reveal as="div" delay={0.12} className="cut-panel p-6 lg:p-8">
          <p className="eyebrow mb-5">Recent orders</p>
          <div className="space-y-4">
            {accountOrders.map((order, index) => (
              <Reveal key={order.id} as="div" delay={0.08 * index} className="grid gap-2 border-t border-border pt-4 text-sm text-muted-foreground sm:grid-cols-[1fr_auto_auto] sm:items-center">
                <div>
                  <p className="font-medium uppercase tracking-[0.24em] text-foreground">{order.id}</p>
                  <p className="mt-1">{order.item}</p>
                </div>
                <p>{order.status}</p>
                <p className="text-primary">{order.total}</p>
              </Reveal>
            ))}
          </div>
        </Reveal>
      </div>
    </div>
  );
}
