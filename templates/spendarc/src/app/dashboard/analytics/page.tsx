"use client";

import { motion } from "motion/react";
import { Activity, Layers, Users, Building2, TrendingUp, TrendingDown } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import {
  StatCard,
  MONTHLY_SPEND,
  ALLOCATION, TOP_VENDORS, TEAM_SPEND,
} from "@/components/dashboard/analytics-charts";
import { formatCurrency } from "@/lib/utils";
import { useClientReady } from "@/hooks/use-client-ready";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";

const E = [0.22, 1, 0.36, 1] as const;

export default function AnalyticsPage() {
  const chartReady = useClientReady();

  return (
    <DashboardShell>
      <div className="space-y-6">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: E }}
          className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-foreground">Analytics</h1>
            <p className="mt-1 text-sm text-muted-foreground">Spend breakdown and burn rate trends.</p>
          </div>
          <select aria-label="Date range" className="rounded-md border border-border bg-card px-3 py-1.5 text-xs text-muted-foreground focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]">
            <option>Last 30 days</option><option>Last 90 days</option><option>This quarter</option>
          </select>
        </motion.div>

        {/* Stat cards with circular gauges */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard label="Monthly Burn" rawValue={128430}
            fmt={v => formatCurrency(v)} change="+8.2% MoM" positive={false}
            gauge={{ value: 128430, max: 150000 }} delay={0.05} />
          <StatCard label="Active Cards" rawValue={247}
            fmt={v => `${Math.round(v)}`} change="+34 this month" positive
            gauge={{ value: 247, max: 300 }} delay={0.13} />
          <StatCard label="Budget Used" rawValue={76}
            fmt={v => `${Math.round(v)}%`} change="On track" positive
            gauge={{ value: 76, max: 100 }} delay={0.21} />
          <StatCard label="Avg Transaction" rawValue={342}
            fmt={v => formatCurrency(v)} change="-$18 vs prior" positive
            gauge={{ value: 342, max: 500 }} delay={0.29} />
        </div>

        {/* Spend curve — smooth area chart */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.38, ease: E }}
          className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <Activity className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">Spend curve</span>
            </div>
            <span className="text-xs text-muted-foreground">Monthly burn: 8 months</span>
          </div>
          <div className="h-56">
            {chartReady && (
              <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} aria-label="Spend curve, monthly burn rate">
                <AreaChart data={MONTHLY_SPEND} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
                  <defs>
                    <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 6" stroke="var(--border)" opacity={0.4} vertical={false} />
                  <XAxis dataKey="month" tick={{ fontSize: 11, fill: "var(--muted-foreground)" }}
                    axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
                    axisLine={false} tickLine={false} width={48}
                    tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "var(--popover)", borderWidth: "1px", borderStyle: "solid", borderColor: "var(--border)",
                      borderRadius: 8, fontSize: 12, color: "var(--foreground)",
                    }}
                    formatter={(v) => [formatCurrency(v as number), "Spend"]}
                    labelStyle={{ color: "var(--muted-foreground)", fontSize: 11 }}
                  />
                  <Area type="monotone" dataKey="value" stroke="var(--primary)" strokeWidth={2.5}
                    fill="url(#areaFill)"
                    dot={{ r: 3.5, fill: "var(--card)", stroke: "var(--primary)", strokeWidth: 2 }}
                    activeDot={{ r: 5, fill: "var(--primary)", stroke: "var(--card)", strokeWidth: 2 }}
                    animationDuration={1600} animationEasing="ease-out" />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>
        </motion.div>

        {/* Allocation bar + Top vendors — side by side */}
        <div className="grid gap-4 lg:grid-cols-5">
          {/* Stacked allocation bar */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.48, ease: E }}
            className="rounded-xl border border-border bg-card p-5 lg:col-span-2">
            <div className="mb-4 flex items-center gap-2">
              <Layers className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">Spend allocation</span>
            </div>
            {/* Stacked horizontal bar */}
            <div className="mb-4 flex h-6 overflow-hidden rounded-full">
              {ALLOCATION.map((seg, i) => (
                <motion.div key={seg.name} className="h-full first:rounded-l-full last:rounded-r-full"
                  style={{ backgroundColor: seg.color, opacity: 0.8 }}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ duration: 0.9, delay: 0.55 + i * 0.08, ease: E }} />
              ))}
            </div>
            {/* Legend */}
            <div className="space-y-2">
              {ALLOCATION.map((seg, i) => (
                <motion.div key={seg.name} className="flex items-center justify-between text-xs"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                  transition={{ delay: 0.7 + i * 0.06 }}>
                  <span className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: seg.color }} />
                    <span className="text-muted-foreground">{seg.name}</span>
                  </span>
                  <span className="tabular-nums font-medium text-foreground">{seg.pct}%</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Top vendors */}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.52, ease: E }}
            className="rounded-xl border border-border bg-card p-5 lg:col-span-3">
            <div className="mb-4 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              <span className="text-sm font-medium text-foreground">Top vendors</span>
            </div>
            <div className="space-y-3">
              {TOP_VENDORS.map((v, i) => (
                <motion.div key={v.name}
                  initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.35, delay: 0.56 + i * 0.06 }}
                  className="flex items-center justify-between rounded-lg bg-muted/30 px-3 py-2.5"
                >
                  <span className="text-sm text-foreground">{v.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-mono tabular-nums font-medium text-foreground">{v.amount}</span>
                    <span className={`flex items-center gap-0.5 text-xs ${v.up ? "text-[var(--credit)]" : "text-[var(--debit)]"}`}>
                      {v.up ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                      {v.trend}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Team budget vs actual */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.6, ease: E }}
          className="rounded-xl border border-border bg-card p-5">
          <div className="mb-4 flex items-center gap-2">
            <Users className="h-4 w-4 text-primary" />
            <span className="text-sm font-medium text-foreground">Team budget vs actual</span>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {TEAM_SPEND.map((team, i) => {
              const pct = (team.spent / team.budget) * 100;
              const over = pct > 100;
              return (
                <motion.div key={team.name}
                  initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4, delay: 0.65 + i * 0.07 }}
                  className="rounded-lg bg-muted/30 p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-foreground">{team.name}</span>
                    <span className={`text-[10px] font-medium ${over ? "text-[var(--debit)]" : "text-[var(--credit)]"}`}>
                      {pct.toFixed(0)}%
                    </span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                    <motion.div className="h-full rounded-full"
                      style={{ backgroundColor: over ? "var(--debit)" : team.color }}
                      initial={{ opacity: 0 }} animate={{ width: `${Math.min(pct, 100)}%` }}
                      transition={{ duration: 1, delay: 0.7 + i * 0.09, ease: E }} />
                  </div>
                  <div className="mt-1.5 flex justify-between text-[10px] text-muted-foreground tabular-nums">
                    <span>{formatCurrency(team.spent)}</span>
                    <span>{formatCurrency(team.budget)}</span>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </DashboardShell>
  );
}
