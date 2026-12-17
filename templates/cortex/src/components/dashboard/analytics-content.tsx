import { TrendingUp, TrendingDown, DollarSign, Zap, AlertTriangle, Clock } from "lucide-react";
import { dailyMetrics, modelUsageBreakdown } from "@/lib/mock-data-extended";

const SUMMARY_CARDS = [
  { label: "Total Runs", value: "13,410", change: "+12%", trend: "up" as const, Icon: Zap },
  { label: "Total Cost", value: "$460.90", change: "+8%", trend: "up" as const, Icon: DollarSign },
  { label: "Avg Latency (P50)", value: "562ms", change: "-4%", trend: "down" as const, Icon: Clock },
  { label: "Error Rate", value: "0.64%", change: "-18%", trend: "down" as const, Icon: AlertTriangle },
] as const;

export function AnalyticsContent() {
  const maxRuns = Math.max(...dailyMetrics.map((d) => d.runs));
  const maxCost = Math.max(...dailyMetrics.map((d) => d.cost));

  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="mb-2">
        <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">Analytics</h1>
        <p className="text-sm text-(--text-secondary) mt-1.5">
          Agent fleet performance, cost breakdown, and usage trends.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {SUMMARY_CARDS.map(({ label, value, change, trend, Icon }, i) => (
          <div
            key={label}
            className="panel p-4 animate-fade-up"
            style={{ animationDelay: `${i * 70}ms` }}
          >
            <div className="flex items-center justify-between mb-2">
              <Icon className="w-4 h-4 text-(--text-tertiary)" aria-hidden="true" />
              <span className={`text-[10px] font-mono flex items-center gap-0.5 ${trend === "down" && label !== "Avg Latency (P50)" ? "text-(--status-error)" : "text-(--status-running)"}`}>
                {trend === "up" ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                {change}
              </span>
            </div>
            <p className="text-xl font-bold text-(--text-primary)">{value}</p>
            <p className="text-[10px] text-(--text-tertiary) mt-0.5">{label} (10d)</p>
          </div>
        ))}
      </div>

      {/* Run Volume Chart (SVG bars) */}
      <div className="panel p-5 animate-fade-up" style={{ animationDelay: "200ms" }}>
        <h2 className="text-sm font-semibold text-(--text-primary) mb-4">Daily Runs</h2>
        <div className="flex items-end gap-2 h-36">
          {dailyMetrics.map(({ date, runs }) => (
            <div key={date} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full rounded-t bg-(--brand-violet) transition-all duration-300"
                style={{ height: `${(runs / maxRuns) * 100}%`, minHeight: 4 }}
              />
              <span className="text-[9px] font-mono text-(--text-tertiary)">{date.split(" ")[1]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Cost by Day */}
      <div className="panel p-5 animate-fade-up" style={{ animationDelay: "250ms" }}>
        <h2 className="text-sm font-semibold text-(--text-primary) mb-4">Daily Cost ($)</h2>
        <div className="flex items-end gap-2 h-28">
          {dailyMetrics.map(({ date, cost }) => (
            <div key={date} className="flex-1 flex flex-col items-center gap-1">
              <div
                className="w-full rounded-t bg-(--brand-amber) transition-all duration-300"
                style={{ height: `${(cost / maxCost) * 100}%`, minHeight: 4 }}
              />
              <span className="text-[9px] font-mono text-(--text-tertiary)">{date.split(" ")[1]}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Model Usage Breakdown */}
      <div className="panel p-5 animate-fade-up" style={{ animationDelay: "300ms" }}>
        <h2 className="text-sm font-semibold text-(--text-primary) mb-4">Usage by Model</h2>
        <div className="flex flex-col gap-3">
          {modelUsageBreakdown.map(({ model, tokens, cost, runs, color }) => {
            const totalTokens = modelUsageBreakdown.reduce((sum, m) => sum + m.tokens, 0);
            const pct = ((tokens / totalTokens) * 100).toFixed(1);
            return (
              <div key={model}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-mono text-(--text-primary)">{model}</span>
                  <span className="text-[10px] text-(--text-tertiary)">
                    {runs.toLocaleString("en-US")} runs / ${cost.toFixed(2)}
                  </span>
                </div>
                <div className="h-2 bg-(--bg-elevated) rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{ width: `${pct}%`, backgroundColor: color }}
                  />
                </div>
                <p className="text-[9px] text-(--text-tertiary) mt-0.5">
                  {(tokens / 1_000_000).toFixed(1)}M tokens ({pct}%)
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
