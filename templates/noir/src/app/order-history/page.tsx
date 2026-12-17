import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Order History",
  description: "View past Noir orders, track shipments, and initiate returns.",
};

const orders = [
  { id: "AR-2048", date: "28 Mar 2026", item: "Studio Tailored Suit", status: "Preparing shipment", total: "$1,920" },
  { id: "AR-1988", date: "14 Mar 2026", item: "Arc Mini Bag", status: "Delivered", total: "$780" },
  { id: "AR-1842", date: "02 Feb 2026", item: "Column Wool Coat", status: "Delivered", total: "$1,480" },
  { id: "AR-1756", date: "18 Dec 2025", item: "Liquid Satin Dress", status: "Delivered", total: "$1,160" },
];

export default function OrderHistoryPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <Reveal as="div" className="mb-8 space-y-4">
            <p className="eyebrow">Order history</p>
            <h1 className="section-title">Every order, tracked from placement to delivery.</h1>
          </Reveal>
          <div className="space-y-4">
            {orders.map((order, i) => (
              <Reveal key={order.id} delay={0.08 * (i + 1)}>
                <div className="cut-panel grid gap-4 p-5 md:grid-cols-[auto_1fr_auto_auto_auto] md:items-center">
                  <span className="font-display text-lg text-primary">{order.id}</span>
                  <div>
                    <p className="font-display text-lg text-foreground">{order.item}</p>
                    <p className="text-sm text-muted-foreground">{order.date}</p>
                  </div>
                  <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{order.status}</span>
                  <span className="text-sm text-foreground">{order.total}</span>
                  <Button asChild variant="secondary" size="sm">
                    <Link href="/account/">Details</Link>
                  </Button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
