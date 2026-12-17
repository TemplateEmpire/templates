import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Order Management",
  description: "Manage Noir orders: view status, process shipments, handle returns.",
};

const orders = [
  { id: "AR-2064", customer: "Sophie Laurent", items: 1, total: "$1,480", status: "Processing", date: "10 Apr 2026" },
  { id: "AR-2063", customer: "James Mitchell", items: 2, total: "$2,700", status: "Shipped", date: "09 Apr 2026" },
  { id: "AR-2062", customer: "Elena Rossi", items: 1, total: "$1,160", status: "Delivered", date: "08 Apr 2026" },
  { id: "AR-2061", customer: "Kai Tanaka", items: 1, total: "$780", status: "Delivered", date: "07 Apr 2026" },
  { id: "AR-2060", customer: "Amara Obi", items: 3, total: "$3,420", status: "Delivered", date: "06 Apr 2026" },
  { id: "AR-2059", customer: "Luca Berger", items: 1, total: "$1,920", status: "Return requested", date: "05 Apr 2026" },
];

const statusColor: Record<string, string> = {
  Processing: "text-primary",
  Shipped: "text-foreground",
  Delivered: "text-muted-foreground",
  "Return requested": "text-[color:var(--brand-rose)]",
};

export default function OrdersPage() {
  return (
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <Reveal as="div" className="space-y-2">
              <p className="eyebrow">Dashboard / Orders</p>
              <h1 className="section-title">Order Management</h1>
            </Reveal>
            <Button asChild variant="secondary" size="sm">
              <Link href="/dashboard/">Back to dashboard</Link>
            </Button>
          </div>

          <Reveal delay={0.1}>
            <div className="cut-panel overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                      <th className="px-5 py-4 font-semibold">Order</th>
                      <th className="px-5 py-4 font-semibold">Customer</th>
                      <th className="px-5 py-4 font-semibold">Items</th>
                      <th className="px-5 py-4 font-semibold">Total</th>
                      <th className="px-5 py-4 font-semibold">Status</th>
                      <th className="px-5 py-4 font-semibold">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {orders.map((o) => (
                      <tr key={o.id} className="border-b border-border last:border-0 transition-colors hover:bg-card/50">
                        <td className="px-5 py-4 text-primary">{o.id}</td>
                        <td className="px-5 py-4 text-foreground">{o.customer}</td>
                        <td className="px-5 py-4 text-muted-foreground">{o.items}</td>
                        <td className="px-5 py-4 text-foreground">{o.total}</td>
                        <td className={`px-5 py-4 text-[11px] font-semibold uppercase tracking-[0.18em] ${statusColor[o.status] ?? "text-muted-foreground"}`}>{o.status}</td>
                        <td className="px-5 py-4 text-muted-foreground">{o.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
  );
}
