/* DEMO_CONTENT
 * Customer-list dashboard populated with fictional VIP records (Sophie
 * Laurent / James Mitchell / Elena Rossi / Kai Tanaka / Amara Obi). All
 * names, emails, order counts, LTV figures, and VIP tiers are placeholder
 * fixtures so the customers table has populated state in the demo build.
 * Replace with a real commerce backend before production use.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { TextScramble } from "@/components/ui/text-scramble";

export const metadata: Metadata = {
  title: "Customers",
  description: "Noir customer management: profiles, order history, VIP status, and lifetime value.",
};

const metrics = [
  { label: "Total Customers", value: "3,842" },
  { label: "VIP Members", value: "284" },
  { label: "Avg. Lifetime Value", value: "$2,640" },
  { label: "Repeat Rate", value: "38%" },
];

const customers = [
  { name: "Sophie Laurent", email: "sophie@example.com", orders: 7, ltv: "$8,240", vip: "Maison", lastOrder: "10 Apr 2026" },
  { name: "James Mitchell", email: "james@example.com", orders: 4, ltv: "$5,680", vip: "Atelier", lastOrder: "09 Apr 2026" },
  { name: "Elena Rossi", email: "elena@example.com", orders: 12, ltv: "$14,220", vip: "Haute", lastOrder: "08 Apr 2026" },
  { name: "Kai Tanaka", email: "kai@example.com", orders: 2, ltv: "$2,260", vip: "Atelier", lastOrder: "07 Apr 2026" },
  { name: "Amara Obi", email: "amara@example.com", orders: 6, ltv: "$7,180", vip: "Maison", lastOrder: "06 Apr 2026" },
];

export default function CustomersPage() {
  return (
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <Reveal as="div" className="space-y-2">
              <p className="eyebrow">Dashboard / Customers</p>
              <h1 className="section-title">Customer Management</h1>
            </Reveal>
            <Button asChild variant="secondary" size="sm">
              <Link href="/dashboard/">Back to dashboard</Link>
            </Button>
          </div>

          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {metrics.map((m, i) => (
              <Reveal key={m.label} delay={0.08 * (i + 1)}>
                <div className="cut-panel p-5">
                  <p className="eyebrow mb-2">{m.label}</p>
                  <p className="font-display text-[1.6rem] leading-none text-foreground">
                    <TextScramble charset="numbers" speed={45}>{m.value}</TextScramble>
                  </p>
                </div>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.3}>
            <div className="cut-panel overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                      <th className="px-5 py-4 font-semibold">Customer</th>
                      <th className="px-5 py-4 font-semibold">Orders</th>
                      <th className="px-5 py-4 font-semibold">LTV</th>
                      <th className="px-5 py-4 font-semibold">VIP Tier</th>
                      <th className="px-5 py-4 font-semibold">Last Order</th>
                    </tr>
                  </thead>
                  <tbody>
                    {customers.map((c) => (
                      <tr key={c.email} className="border-b border-border last:border-0 transition-colors hover:bg-card/50">
                        <td className="px-5 py-4">
                          <p className="text-foreground">{c.name}</p>
                          <p className="text-[11px] text-muted-foreground">{c.email}</p>
                        </td>
                        <td className="px-5 py-4 text-foreground">{c.orders}</td>
                        <td className="px-5 py-4 text-primary">{c.ltv}</td>
                        <td className="px-5 py-4 text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">{c.vip}</td>
                        <td className="px-5 py-4 text-muted-foreground">{c.lastOrder}</td>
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
