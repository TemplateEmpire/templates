import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { TextScramble } from "@/components/ui/text-scramble";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Noir store management dashboard. Revenue, orders, and inventory at a glance.",
};

const stats = [
  { label: "Revenue (MTD)", value: "$284K", change: "+12.4%" },
  { label: "Orders", value: "223", change: "+8.1%" },
  { label: "Avg. Order Value", value: "$1,274", change: "+3.2%" },
  { label: "Return Rate", value: "4.8%", change: "-1.1%" },
];

const recentOrders = [
  { id: "AR-2064", customer: "Sophie L.", item: "Column Wool Coat", total: "$1,480", status: "Processing" },
  { id: "AR-2063", customer: "James M.", item: "Studio Tailored Suit", total: "$1,920", status: "Shipped" },
  { id: "AR-2062", customer: "Elena R.", item: "Liquid Satin Dress", total: "$1,160", status: "Delivered" },
  { id: "AR-2061", customer: "Kai T.", item: "Arc Mini Bag", total: "$780", status: "Delivered" },
];

export default function DashboardPage() {
  return (
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <div className="mb-8">
            <Reveal as="div" className="space-y-2">
              <p className="eyebrow">Store management</p>
              <h1 className="section-title">Dashboard</h1>
            </Reveal>
          </div>

          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {stats.map((stat, i) => (
              <Reveal key={stat.label} delay={0.08 * (i + 1)}>
                <div className="cut-panel p-5">
                  <p className="eyebrow mb-2">{stat.label}</p>
                  <div className="flex items-end gap-3">
                    <p className="font-display text-[1.6rem] leading-none text-foreground">
                      <TextScramble charset="numbers" speed={45}>{stat.value}</TextScramble>
                    </p>
                    <span className={`pb-0.5 text-[11px] font-semibold ${stat.change.startsWith("+") ? "text-primary" : "text-muted-foreground"}`}>
                      {stat.change}
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.3}>
            <div className="cut-panel overflow-hidden">
              <div className="border-b border-border px-5 py-4">
                <p className="eyebrow">Recent orders</p>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                      <th className="px-5 py-3 font-semibold">Order</th>
                      <th className="px-5 py-3 font-semibold">Customer</th>
                      <th className="px-5 py-3 font-semibold">Item</th>
                      <th className="px-5 py-3 font-semibold">Total</th>
                      <th className="px-5 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentOrders.map((order) => (
                      <tr key={order.id} className="border-b border-border last:border-0">
                        <td className="px-5 py-3 text-primary">{order.id}</td>
                        <td className="px-5 py-3 text-foreground">{order.customer}</td>
                        <td className="px-5 py-3 text-muted-foreground">{order.item}</td>
                        <td className="px-5 py-3 text-foreground">{order.total}</td>
                        <td className="px-5 py-3 text-muted-foreground">{order.status}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>

          <Reveal delay={0.4}>
            <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
          </Reveal>
        </div>
      </section>
  );
}
