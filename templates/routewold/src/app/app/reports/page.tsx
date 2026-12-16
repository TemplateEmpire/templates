import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { WEEKLY_METRICS } from "@/lib/mock-data";
import { BarChart3, TrendingUp, Fuel, Clock } from "lucide-react";

export const metadata: Metadata = {
  title: "Reports & Analytics",
  description: "Fleet performance reports, delivery metrics, and fuel analysis.",
};

export default function ReportsPage() {
  const totalDeliveries = WEEKLY_METRICS.reduce((a, m) => a + m.deliveries, 0);
  const avgOnTime = Math.round(WEEKLY_METRICS.reduce((a, m) => a + m.onTimePercent, 0) / WEEKLY_METRICS.length);
  const totalFuelCost = WEEKLY_METRICS.reduce((a, m) => a + m.fuelCostGBP, 0);
  const totalDistance = WEEKLY_METRICS.reduce((a, m) => a + m.distanceKm, 0);
  const maxDeliveries = Math.max(...WEEKLY_METRICS.map((m) => m.deliveries));

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-2xl)" }}>Reports & Analytics</h1>
          <p className="text-sm text-[var(--text-tertiary)] mt-0.5">Weekly performance summary</p>
        </div>
        <Badge variant="blue">This week</Badge>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Deliveries", value: totalDeliveries, icon: BarChart3 },
          { label: "On-Time Rate", value: `${avgOnTime}%`, icon: Clock },
          { label: "Fuel Cost", value: `£${totalFuelCost}`, icon: Fuel },
          { label: "Distance", value: `${(totalDistance / 1000).toFixed(1)}k km`, icon: TrendingUp },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center gap-2 mb-2">
              <Icon className="size-4 text-[var(--accent-text)]" aria-hidden="true" />
              <p className="text-xs text-[var(--text-tertiary)]">{label}</p>
            </div>
            <p className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-2xl)" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Deliveries bar chart */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
        <h2 className="font-semibold text-[var(--text-primary)] mb-4" style={{ fontSize: "var(--fs-sm)" }}>Daily Deliveries</h2>
        <svg viewBox="0 0 500 180" className="w-full h-auto" aria-label="Daily deliveries chart" role="img">
          <title>Daily deliveries bar chart</title>
          {WEEKLY_METRICS.map((m, i) => {
            const barHeight = (m.deliveries / maxDeliveries) * 120;
            const x = i * 68 + 30;
            return (
              <g key={m.day}>
                <rect x={x} y={140 - barHeight} width="48" height={barHeight} rx="4" fill="var(--accent)" opacity={0.6 + (m.onTimePercent / 100) * 0.4} />
                <text x={x + 24} y={135 - barHeight} textAnchor="middle" fontSize="10" fill="var(--text-primary)" fontFamily="var(--font-mono)">{m.deliveries}</text>
                <text x={x + 24} y={160} textAnchor="middle" fontSize="10" fill="var(--text-tertiary)" fontFamily="var(--font-mono)">{m.day}</text>
                <text x={x + 24} y={173} textAnchor="middle" fontSize="8" fill="var(--text-tertiary)" fontFamily="var(--font-mono)">{m.onTimePercent}%</text>
              </g>
            );
          })}
          <line x1="20" y1="140" x2="500" y2="140" stroke="var(--border-default)" strokeWidth="1" />
        </svg>
      </div>

      {/* On-time rate trend */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
        <h2 className="font-semibold text-[var(--text-primary)] mb-4" style={{ fontSize: "var(--fs-sm)" }}>On-Time Rate Trend</h2>
        <svg viewBox="0 0 500 120" className="w-full h-auto" aria-label="On-time rate trend chart" role="img">
          <title>On-time rate line chart</title>
          {/* Target line at 95% */}
          <line x1="30" y1={120 - (95 / 100) * 100} x2="480" y2={120 - (95 / 100) * 100} stroke="var(--accent)" strokeWidth="1" strokeDasharray="4 4" />
          <text x="484" y={120 - (95 / 100) * 100 + 4} fontSize="8" fill="var(--accent)" fontFamily="var(--font-mono)">95% target</text>
          {/* Line */}
          <polyline
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2"
            points={WEEKLY_METRICS.map((m, i) => `${i * 68 + 54},${120 - (m.onTimePercent / 100) * 100}`).join(" ")}
          />
          {/* Dots */}
          {WEEKLY_METRICS.map((m, i) => (
            <g key={m.day}>
              <circle cx={i * 68 + 54} cy={120 - (m.onTimePercent / 100) * 100} r="4" fill="var(--accent)" />
              <text x={i * 68 + 54} y={120 - (m.onTimePercent / 100) * 100 - 8} textAnchor="middle" fontSize="8" fill="var(--text-primary)" fontFamily="var(--font-mono)">{m.onTimePercent}%</text>
            </g>
          ))}
        </svg>
      </div>

      {/* Weekly table */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)]">
          <h2 className="font-semibold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-sm)" }}>Weekly Breakdown</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="dense-table w-full">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                {["Day", "Deliveries", "On-Time %", "Fuel Cost", "Distance"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {WEEKLY_METRICS.map((m) => (
                <tr key={m.day} className="hover:bg-[var(--bg-elevated)] transition-colors">
                  <td className="px-4 py-3 font-medium text-[var(--text-primary)]">{m.day}</td>
                  <td className="px-4 py-3 font-mono text-[var(--text-primary)]">{m.deliveries}</td>
                  <td className="px-4 py-3">
                    <span className={`font-mono ${m.onTimePercent >= 95 ? "text-[var(--stock-healthy)]" : m.onTimePercent >= 90 ? "text-[var(--text-primary)]" : "text-[var(--stock-low)]"}`}>
                      {m.onTimePercent}%
                    </span>
                  </td>
                  <td className="px-4 py-3 font-mono text-[var(--text-secondary)]">£{m.fuelCostGBP}</td>
                  <td className="px-4 py-3 font-mono text-[var(--text-secondary)]">{m.distanceKm} km</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
