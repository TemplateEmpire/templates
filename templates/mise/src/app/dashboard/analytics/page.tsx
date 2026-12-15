/* DEMO_CONTENT
 * Analytics dashboard — revenue heatmap + cover throughput trends.
 * Replace with real metrics before publishing.
 */
import type { Metadata } from "next";
import { TrendingUp, Clock, Receipt, Users } from "lucide-react";
import { RevenueHeatmap } from "@/components/dashboard/RevenueHeatmap";
import { COVERS_7_DAY } from "@/lib/dashboard-data";

export const metadata: Metadata = {
  title: "Analytics"
};

const ANALYTICS_KPIS = [
  { Icon: Users,      label: "Avg. covers/service",  value: "84",      delta: "+11%",     hint: "vs prior 4 weeks" },
  { Icon: Clock,      label: "Avg. turn time",        value: "1h 28m",  delta: "−6m",      hint: "vs prior 4 weeks" },
  { Icon: Receipt,    label: "Avg. spend per cover",  value: "£42",     delta: "+£3",      hint: "wine list rebalance" },
  { Icon: TrendingUp, label: "Table utilisation",     value: "73%",     delta: "+4 pts",   hint: "weeknight + 9 pts" },
];

export default function AnalyticsPage() {
  const total = COVERS_7_DAY.reduce((s, d) => s + d.covers, 0);
  const max = Math.max(...COVERS_7_DAY.map((d) => d.covers));

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)"><span aria-hidden="true" className="inline-block h-px w-6 bg-(--brand-accent)" />
          Insights · Analytics
        </p>
        <h1 className="font-display tracking-tight" style={{ fontSize: "clamp(1.85rem, 1.5vw + 1rem, 2.4rem)", fontWeight: 400, lineHeight: "1.1" }}>Service analytics</h1>
        <p className="max-w-2xl mt-1 font-display italic text-(--text-secondary) leading-relaxed" style={{ fontSize: "1rem" }}>
          Where the revenue actually comes from. Use the heatmap to find the unloved hours and the
          cover-trend to time your menu drops.
        </p>
      </header>

      {/* Top-line metrics */}
      <section aria-label="Headline metrics" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ANALYTICS_KPIS.map(({ Icon, label, value, delta, hint }) => (
          <div key={label} className="rounded-xl border border-white/8 bg-(--bg-elevated) p-5">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-(--text-tertiary)">{label}</p>
              <Icon className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight">{value}</p>
            <p className="mt-1 text-xs text-(--text-tertiary)">
              <span style={{ color: "var(--brand-accent-text)" }}>{delta}</span> · {hint}
            </p>
          </div>
        ))}
      </section>

      <RevenueHeatmap />

      {/* Cover trend bar chart */}
      <section className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-base font-semibold text-(--text-primary)">Covers by day</h2>
          <p className="text-xs text-(--text-tertiary)">{total} covers · last 7 days</p>
        </div>
        <div className="flex items-end gap-3 h-48">
          {COVERS_7_DAY.map((d) => {
            const heightPct = (d.covers / max) * 100;
            return (
              <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
                <div className="flex w-full flex-1 items-end">
                  <div
                    className="w-full rounded-md transition-all"
                    style={{
                      height: `${heightPct}%`,
                      background: "linear-gradient(180deg, color-mix(in oklch, var(--brand-accent) 80%, transparent), color-mix(in oklch, var(--brand-accent) 30%, transparent))",
                    }}
                    title={`${d.day}: ${d.covers} covers`}
                  />
                </div>
                <span className="text-[10px] uppercase tracking-wider text-(--text-tertiary)">{d.day}</span>
                <span className="text-xs font-mono text-(--text-primary)">{d.covers}</span>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
