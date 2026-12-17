"use client";

import { useEffect, useState } from "react";
import { useMotionSafe } from "@/lib/motion";
import { TrendingUp, CreditCard, CheckCircle, AlertCircle, Activity, TrendingDown, PiggyBank } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TRANSACTIONS } from "@/lib/finance-data";
import { MONTHLY_SPEND } from "@/components/dashboard/analytics-charts";
import { formatCurrency } from "@/lib/utils";
import { useClientReady } from "@/hooks/use-client-ready";
import {
  AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer,
  PieChart, Pie, Cell,
} from "recharts";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";

function useCountUp(target: number, duration = 1200) {
  const [val, setVal] = useState(0);
  const rm = !useMotionSafe();

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (rm) { setVal(target); return; }
    let start: number | null = null;
    const step = (ts: number) => {
      if (!start) start = ts;
      const pct = Math.min((ts - start) / duration, 1);
      setVal(Math.floor(pct * target));
      if (pct < 1) requestAnimationFrame(step);
    };
    const id = requestAnimationFrame(step);
    return () => cancelAnimationFrame(id);
  }, [target, duration, rm]);

  return val;
}

const DONUT_DATA = [
  { name: "SaaS", value: 42380, pct: "33%", color: "var(--primary)" },
  { name: "Cloud", value: 28254, pct: "22%", color: "var(--chart-violet)" },
  { name: "Travel", value: 23117, pct: "18%", color: "var(--pending)" },
  { name: "Marketing", value: 19265, pct: "15%", color: "var(--credit)" },
  { name: "Other", value: 15414, pct: "12%", color: "var(--muted-foreground)" },
];

const KPI_CARDS = [
  {
    label: "Total spend (MTD)",
    value: 128_430,
    isCurrency: true,
    change: "+12.4%",
    positive: false,
    icon: TrendingUp,
    color: "text-[var(--debit)]",
  },
  {
    label: "Active cards",
    value: 3,
    isCurrency: false,
    change: "+1 this month",
    positive: true,
    icon: CreditCard,
    color: "text-primary",
  },
  {
    label: "Pending approvals",
    value: 14,
    isCurrency: false,
    change: "4 urgent",
    positive: false,
    icon: AlertCircle,
    color: "text-[var(--pending)]",
  },
  {
    label: "Approved this month",
    value: 86,
    isCurrency: false,
    change: "+8 vs last month",
    positive: true,
    icon: CheckCircle,
    color: "text-[var(--credit)]",
  },
];

function KpiCard({
  label,
  value,
  isCurrency,
  change,
  positive,
  icon: Icon,
  color,
  index,
}: (typeof KPI_CARDS)[0] & { index: number }) {
  const countVal = useCountUp(value);

  return (
    <div
      className="animate-fade-up"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-2">
          <CardTitle className="text-sm font-medium text-muted-foreground">{label}</CardTitle>
          <Icon className={`h-4 w-4 ${color}`} />
        </CardHeader>
        <CardContent>
          <div className={`num text-3xl font-bold text-foreground`}>
            {isCurrency ? formatCurrency(countVal) : countVal.toLocaleString("en-US")}
          </div>
          <p className={`mt-1 text-xs ${positive ? "text-[var(--credit)]" : "text-muted-foreground"}`}>
            {change}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

/** Compact sparkline chart for the overview */
function SpendSparkline({ chartReady }: Readonly<{ chartReady: boolean }>) {
  return (
    <div className="h-28">
      {chartReady && (
        <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} aria-label="Monthly spend trend">
          <AreaChart data={MONTHLY_SPEND} margin={{ top: 4, right: 4, bottom: 0, left: 4 }}>
            <defs>
              <linearGradient id="sparkFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.2} />
                <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="month" tick={{ fontSize: 10, fill: "var(--muted-foreground)" }}
              axisLine={false} tickLine={false} />
            <YAxis hide />
            <Tooltip
              contentStyle={{
                backgroundColor: "var(--popover)", borderWidth: "1px", borderStyle: "solid", borderColor: "var(--border)",
                borderRadius: 8, fontSize: 12, color: "var(--foreground)",
              }}
              formatter={(v) => [formatCurrency(v as number), "Spend"]}
              labelStyle={{ color: "var(--muted-foreground)", fontSize: 11 }}
            />
            <Area type="monotone" dataKey="value" stroke="var(--primary)" strokeWidth={2}
              fill="url(#sparkFill)" dot={{ r: 3, fill: "var(--card)", stroke: "var(--primary)", strokeWidth: 1.5 }}
              activeDot={{ r: 5, fill: "var(--primary)", stroke: "var(--card)", strokeWidth: 2 }}
              animationDuration={1400} animationEasing="ease-out" />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const recent = TRANSACTIONS.slice(0, 8);
  const chartReady = useClientReady();

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Overview</h1>
          <p className="text-sm text-muted-foreground">Welcome back, Alex. Here&apos;s your financial snapshot.</p>
        </div>

        {/* Savings achieved — Ramp-style aspirational counter */}
        <div
          className="animate-fade-up flex items-center gap-4 rounded-xl border border-[var(--credit)]/20 bg-[var(--credit)]/5 px-5 py-4"
          style={{ animationDelay: "100ms" }}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--credit)]/15">
            <PiggyBank className="h-5 w-5 text-[var(--credit)]" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Total savings identified this quarter</p>
            <p className="text-2xl font-bold font-mono tabular-nums text-[var(--credit)]">
              ${useCountUp(24380).toLocaleString("en-US")}
            </p>
          </div>
          <div className="ml-auto text-right hidden sm:block">
            <p className="text-xs text-muted-foreground">vs. last quarter</p>
            <p className="text-sm font-semibold text-[var(--credit)] flex items-center gap-1">
              <TrendingDown className="h-3.5 w-3.5" /> 18% less waste
            </p>
          </div>
        </div>

        {/* KPI grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {KPI_CARDS.map((kpi, i) => (
            <KpiCard key={kpi.label} {...kpi} index={i} />
          ))}
        </div>

        {/* Spend trend sparkline */}
        <div className="animate-fade-up" style={{ animationDelay: "350ms" }}>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-3">
              <div className="flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                <CardTitle className="text-base">Spend trend</CardTitle>
              </div>
              <span className="text-xs text-muted-foreground">8-month burn curve</span>
            </CardHeader>
            <CardContent className="pb-4 pt-0">
              <SpendSparkline chartReady={chartReady} />
            </CardContent>
          </Card>
        </div>

        {/* Recent transactions */}
        <div className="animate-fade-up" style={{ animationDelay: "450ms" }}>
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Recent transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-0">
                {recent.map((tx, i) => (
                  <div
                    key={tx.id}
                    className="animate-fade-in flex items-center justify-between border-b border-border/50 py-3 last:border-0"
                    style={{ animationDelay: `${500 + i * 30}ms` }}
                  >
                    <div>
                      <p className="text-sm font-medium text-foreground">{tx.merchant}</p>
                      <p className="text-xs text-muted-foreground">{tx.category} · {tx.date}</p>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Badge variant={tx.status}>{tx.status}</Badge>
                      <span
                        className={`num text-sm font-semibold ${
                          tx.type === "credit" ? "text-[var(--credit)]" : "text-foreground"
                        }`}
                      >
                        {tx.type === "credit" ? "+" : "-"}
                        {formatCurrency(tx.amount)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
        {/* ── Spend Category Donut + Cash Flow Forecast ─────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Spend by Category Donut */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Spend by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-6">
                <div className="relative h-32 w-32 shrink-0">
                  {chartReady && (
                    <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0} aria-label="Spend by category">
                      <PieChart>
                        <Pie
                          data={DONUT_DATA} dataKey="value" cx="50%" cy="50%"
                          innerRadius="65%" outerRadius="90%" paddingAngle={2}
                          strokeWidth={0} animationDuration={1000} animationEasing="ease-out"
                        >
                          {DONUT_DATA.map((d) => (
                            <Cell key={d.name} fill={d.color} />
                          ))}
                        </Pie>
                      </PieChart>
                    </ResponsiveContainer>
                  )}
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-lg font-bold font-mono tabular-nums text-foreground">$128K</span>
                    <span className="text-[9px] text-muted-foreground">MTD</span>
                  </div>
                </div>
                <div className="space-y-2 flex-1 text-xs">
                  {DONUT_DATA.map((c) => (
                    <div key={c.name} className="flex items-center gap-2">
                      <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: c.color }} />
                      <span className="text-muted-foreground w-16">{c.name}</span>
                      <span className="font-mono text-foreground tabular-nums">{formatCurrency(c.value)}</span>
                      <span className="ml-auto font-mono text-muted-foreground tabular-nums">{c.pct}</span>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Cash Flow Forecast */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-semibold">Cash Flow Forecast</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {[
                  { month: "Apr", inflow: 186000, outflow: 142000 },
                  { month: "May", inflow: 192000, outflow: 148000 },
                  { month: "Jun", inflow: 188000, outflow: 155000 },
                  { month: "Jul (proj)", inflow: 195000, outflow: 152000 },
                  { month: "Aug (proj)", inflow: 198000, outflow: 158000 },
                ].map((m) => {
                  const net = m.inflow - m.outflow;
                  const barWidth = (m.outflow / m.inflow) * 100;
                  return (
                    <div key={m.month}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-xs text-muted-foreground w-20">{m.month}</span>
                        <span className="text-[10px] font-mono text-muted-foreground">
                          {formatCurrency(m.inflow)} in · {formatCurrency(m.outflow)} out
                        </span>
                        <span className={`text-xs font-mono font-semibold tabular-nums ${net > 0 ? "text-[var(--credit)]" : "text-[var(--debit)]"}`}>
                          +{formatCurrency(net)}
                        </span>
                      </div>
                      <div className="h-2 bg-[var(--credit)]/15 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-primary/60" style={{ width: `${barWidth}%` }} />
                      </div>
                    </div>
                  );
                })}
                <p className="text-[10px] text-muted-foreground pt-2 border-t border-border">
                  Projected net positive: <span className="font-semibold text-[var(--credit)]">$205K</span> over next 5 months. Based on trailing 3-month averages.
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
      </div>
    </DashboardShell>
  );
}
