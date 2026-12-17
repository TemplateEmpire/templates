import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { TextScramble } from "@/components/ui/text-scramble";

export const metadata: Metadata = {
  title: "Analytics",
  description: "Noir revenue analytics: sales trends, conversion funnels, and category performance.",
};

const kpis = [
  { label: "Gross Revenue", value: "$284K", period: "This month", change: "+12.4%" },
  { label: "Net Revenue", value: "$248K", period: "This month", change: "+11.8%" },
  { label: "Conversion Rate", value: "3.2%", period: "This month", change: "+0.4%" },
  { label: "Avg. Session Value", value: "$41", period: "This month", change: "+6.1%" },
];

const categories = [
  { name: "Outerwear", revenue: "$98,400", orders: 66, aov: "$1,491" },
  { name: "Dresses", revenue: "$72,600", orders: 63, aov: "$1,152" },
  { name: "Tailoring", revenue: "$67,200", orders: 35, aov: "$1,920" },
  { name: "Accessories", revenue: "$45,800", orders: 59, aov: "$776" },
];

const funnel = [
  { stage: "Sessions", count: "6,970", pct: "100%" },
  { stage: "Product views", count: "4,750", pct: "68.1%" },
  { stage: "Add to bag", count: "795", pct: "11.4%" },
  { stage: "Checkout started", count: "397", pct: "5.7%" },
  { stage: "Orders completed", count: "223", pct: "3.2%" },
];

export default function AnalyticsPage() {
  return (
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <Reveal as="div" className="space-y-2">
              <p className="eyebrow">Dashboard / Analytics</p>
              <h1 className="section-title">Revenue Analytics</h1>
            </Reveal>
            <Button asChild variant="secondary" size="sm">
              <Link href="/dashboard/">Back to dashboard</Link>
            </Button>
          </div>

          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpis.map((kpi, i) => (
              <Reveal key={kpi.label} delay={0.08 * (i + 1)}>
                <div className="cut-panel p-5">
                  <p className="eyebrow mb-1">{kpi.label}</p>
                  <p className="font-display text-[1.6rem] leading-none text-foreground">
                    <TextScramble charset="numbers" speed={45}>{kpi.value}</TextScramble>
                  </p>
                  <p className="mt-1 text-[11px] text-muted-foreground">{kpi.period} <span className="text-primary">{kpi.change}</span></p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <Reveal delay={0.3}>
              <div className="cut-panel overflow-hidden">
                <div className="border-b border-border px-5 py-4">
                  <p className="eyebrow">Category performance</p>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        <th className="px-5 py-3 font-semibold">Category</th>
                        <th className="px-5 py-3 font-semibold">Revenue</th>
                        <th className="px-5 py-3 font-semibold">Orders</th>
                        <th className="px-5 py-3 font-semibold">AOV</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories.map((c) => (
                        <tr key={c.name} className="border-b border-border last:border-0">
                          <td className="px-5 py-3 text-foreground">{c.name}</td>
                          <td className="px-5 py-3 text-primary">{c.revenue}</td>
                          <td className="px-5 py-3 text-muted-foreground">{c.orders}</td>
                          <td className="px-5 py-3 text-muted-foreground">{c.aov}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.4}>
              <div className="cut-panel p-6">
                <p className="eyebrow mb-4">Conversion funnel</p>
                <div className="space-y-3">
                  {funnel.map((f) => (
                    <div key={f.stage} className="flex items-center justify-between border-t border-border pt-3">
                      <span className="text-sm text-foreground">{f.stage}</span>
                      <div className="flex items-center gap-4">
                        <span className="text-sm text-muted-foreground">{f.count}</span>
                        <span className="w-12 text-right text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{f.pct}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
  );
}
