/* DEMO_CONTENT
 * Casewold — Reports / Analytics page.
 * Revenue by client, utilisation gauges, matter profitability table.
 */
"use client";

import { TrendingUp, TrendingDown } from "lucide-react";
import { AnimatedCounter } from "@/components/dashboard/AnimatedCounter";
import { HorizontalBar } from "@/components/dashboard/charts";
import { MATTERS, INVOICES } from "@/lib/dashboard-data";

// Revenue by client (paid invoices)
const clientRevenue = INVOICES.reduce<Record<string, number>>((acc, inv) => {
  if (inv.status === "Paid") {
    acc[inv.client] = (acc[inv.client] ?? 0) + inv.amount;
  }
  return acc;
}, {});

const CLIENT_REVENUE = Object.entries(clientRevenue)
  .map(([client, revenue]) => ({ client, revenue }))
  .sort((a, b) => b.revenue - a.revenue);

const maxClientRevenue = Math.max(...CLIENT_REVENUE.map((c) => c.revenue), 1);

const MATTER_PNL = MATTERS.map((m) => ({
  ref: m.ref,
  name: m.name,
  type: m.type,
  estimate: m.totalFeeEstimate,
  billed: m.billedToDate,
  realization: Math.round((m.billedToDate / m.totalFeeEstimate) * 100),
  hours: m.unbilledHours,
})).sort((a, b) => b.billed - a.billed);

const TIMEKEEPERS = [
  { name: "Eleanor Voss", target: 35, actual: 31.5, role: "Partner" },
  { name: "James Okafor", target: 40, actual: 37.5, role: "Associate" },
  { name: "Priya Sharma", target: 40, actual: 38.0, role: "Associate" },
  { name: "Nadia Christodoulou", target: 40, actual: 29.0, role: "Associate" },
  { name: "Tom Whitfield", target: 40, actual: 42.0, role: "Associate" },
];

function UtilisationGauge({ name, target, actual }: { name: string; target: number; actual: number }) {
  const pct = Math.round((actual / target) * 100);
  const over = pct >= 100;
  const color = over ? "var(--severity-success)" : "var(--brand-accent)";
  return (
    <div className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-4 text-center">
      <div className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {name.split(" ")[0]}
      </div>
      {/* Animated conic-gradient gauge — fills from 0 to pct on mount */}
      <div
        className="relative mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full"
        style={{
          background: `conic-gradient(${color} ${Math.min(pct, 100)}%, var(--border-subtle) 0%)`,
          animation: "gauge-fill 1300ms cubic-bezier(0.22, 1, 0.36, 1) both",
          ["--gauge-pct" as string]: `${Math.min(pct, 100)}%`,
          ["--gauge-color" as string]: color,
        }}
        role="meter"
        aria-valuenow={pct}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`${name} utilisation: ${pct}%`}
      >
        <div className="absolute inset-2 flex items-center justify-center rounded-full bg-(--bg-elevated)">
          <span className={`text-sm font-bold ${over ? "text-[var(--severity-success)]" : "text-(--text-primary)"} tabular-nums`}>
            <AnimatedCounter value={pct} suffix="%" />
          </span>
        </div>
      </div>
      <p className="text-xs font-medium text-(--text-primary) tabular-nums">
        <AnimatedCounter value={actual} decimals={1} suffix="h" />
      </p>
      <p className="text-[10px] text-muted-foreground">of {target}h target</p>
      <div className="mt-2 flex items-center justify-center gap-1">
        {over ? (
          <TrendingUp className="h-3 w-3 text-[var(--severity-success)]" aria-hidden="true" />
        ) : (
          <TrendingDown className="h-3 w-3 text-[var(--severity-warning)]" aria-hidden="true" />
        )}
        <span className={`text-[10px] tabular-nums ${over ? "text-[var(--severity-success)]" : "text-[var(--severity-warning)]"}`}>
          {over ? `+${(actual - target).toFixed(1)}h` : `-${(target - actual).toFixed(1)}h`}
        </span>
      </div>
    </div>
  );
}

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-8">
      {/* Header */}
      <header>
        <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Analytics</p>
        <h1 className="text-2xl font-semibold tracking-tight">Reports</h1>
        <p className="text-sm text-muted-foreground">Revenue, utilisation, and matter profitability.</p>
      </header>

      {/* Revenue by client */}
      <section aria-labelledby="revenue-client-heading">
        <h2 id="revenue-client-heading" className="mb-4 text-sm font-semibold">Revenue by Client (Collected)</h2>
        <div className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-6">
          {CLIENT_REVENUE.length > 0 ? (
            <div className="flex flex-col gap-4">
              {CLIENT_REVENUE.map(({ client, revenue }, i) => (
                <HorizontalBar
                  key={client}
                  label={client}
                  value={revenue}
                  max={maxClientRevenue}
                  delay={i * 120}
                />
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">No paid invoices yet.</p>
          )}
        </div>
      </section>

      {/* Utilisation gauges */}
      <section aria-labelledby="utilisation-heading">
        <h2 id="utilisation-heading" className="mb-4 text-sm font-semibold">Timekeeper Utilisation (This Week)</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {TIMEKEEPERS.map((tk) => (
            <UtilisationGauge key={tk.name} {...tk} />
          ))}
        </div>
      </section>

      {/* Matter profitability */}
      <section aria-labelledby="matter-pnl-heading">
        <h2 id="matter-pnl-heading" className="mb-4 text-sm font-semibold">Matter Profitability</h2>

        {/* Mobile: stacked card list */}
        <div className="sm:hidden rounded-xl border border-(--border-subtle) bg-(--bg-elevated) divide-y divide-(--border-subtle)">
          {MATTER_PNL.map((m, i) => (
            <div key={m.ref} className="flex flex-col gap-2 px-4 py-3 hover:bg-tint/3 transition-colors">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-(--text-primary)">{m.name}</p>
                  <p className="text-[10px] text-muted-foreground">{m.ref} · {m.type}</p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-sm font-semibold text-(--text-primary) tabular-nums">
                    <AnimatedCounter value={m.billed} prefix="$" />
                  </p>
                  <p className="text-[10px] text-muted-foreground tabular-nums">
                    of <AnimatedCounter value={m.estimate} prefix="$" />
                  </p>
                </div>
              </div>
              <div>
                <div className="h-1.5 overflow-hidden rounded-full bg-tint/8">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, m.realization)}%`,
                      background: m.realization >= 90 ? "var(--severity-success)" : m.realization >= 70 ? "var(--brand-accent)" : "var(--severity-warning)",
                      transformOrigin: "left center",
                      animation: `bar-grow 1100ms ${i * 80}ms cubic-bezier(0.22, 1, 0.36, 1) both`,
                    }}
                  />
                </div>
                <div className="mt-1 flex items-center justify-between text-[10px] text-muted-foreground tabular-nums">
                  <span>{m.realization}% realised</span>
                  <span>{m.hours}h unbilled</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Desktop: table-like grid */}
        <div className="hidden sm:block rounded-xl border border-(--border-subtle) bg-(--bg-elevated) overflow-x-auto">
          <div className="min-w-[760px] grid grid-cols-12 gap-4 px-5 py-2.5 bg-tint/3 text-[10px] uppercase tracking-widest text-muted-foreground">
            <span className="col-span-4">Matter</span>
            <span className="col-span-1">Type</span>
            <span className="col-span-2 text-right">Estimate</span>
            <span className="col-span-2 text-right">Billed</span>
            <span className="col-span-2">Realisation</span>
            <span className="col-span-1 text-right">Unbilled</span>
          </div>
          {MATTER_PNL.map((m, i) => (
            <div key={m.ref} className="min-w-[760px] grid grid-cols-12 items-center gap-4 border-t border-(--border-subtle) px-5 py-3.5 transition-colors hover:bg-tint/3">
              <div className="col-span-4 min-w-0">
                <p className="text-sm font-medium text-(--text-primary) truncate">{m.name}</p>
                <p className="text-[10px] text-muted-foreground">{m.ref}</p>
              </div>
              <span className="col-span-1 text-xs text-muted-foreground">{m.type.slice(0, 4)}</span>
              <span className="col-span-2 text-right text-xs text-muted-foreground tabular-nums">
                <AnimatedCounter value={m.estimate} prefix="$" />
              </span>
              <span className="col-span-2 text-right text-xs font-semibold text-(--text-primary) tabular-nums">
                <AnimatedCounter value={m.billed} prefix="$" />
              </span>
              <div className="col-span-2">
                <div className="h-1.5 overflow-hidden rounded-full bg-tint/8">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min(100, m.realization)}%`,
                      background: m.realization >= 90 ? "var(--severity-success)" : m.realization >= 70 ? "var(--brand-accent)" : "var(--severity-warning)",
                      transformOrigin: "left center",
                      animation: `bar-grow 1100ms ${i * 80}ms cubic-bezier(0.22, 1, 0.36, 1) both`,
                    }}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground tabular-nums">{m.realization}%</span>
              </div>
              <span className="col-span-1 text-right text-xs text-muted-foreground tabular-nums">{m.hours}h</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
