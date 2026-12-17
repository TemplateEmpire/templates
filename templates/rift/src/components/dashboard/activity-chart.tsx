/* DEMO_CONTENT
 * 30-day activity area chart for the dashboard overview. Recharts
 * AreaChart with a fade-to-transparent gradient fill using the kit's
 * --brand-accent token. Client-only because recharts ships browser
 * code; extracted so the surrounding dashboard page can stay server.
 */
"use client";

import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Area, AreaChart, ResponsiveContainer, Tooltip } from "recharts";

interface ActivityChartProps {
  /** 30-element series of daily match counts. */
  values: readonly number[];
}

export function ActivityChart({ values }: ActivityChartProps) {
  const data = values.map((v, i) => ({ day: i + 1, matches: v }));
  // CSS `prefers-reduced-motion` zeroes the `.animate-*` utilities globally
  // but doesn't reach the SVG that recharts paints — gate the in-chart
  // entry animation explicitly so reduced-motion users see a static chart.
  const reduced = useReducedMotion();
  const total = data.reduce((sum, d) => sum + d.matches, 0);
  const peak = Math.max(...data.map((d) => d.matches));
  return (
    // The recharts SVG output is fundamentally a paint, not semantic content
    // — `role="img"` + concise `aria-label` is the canonical accessible name
    // (matches the previous inline-SVG implementation's a11y contract). The
    // inner wrapper hides the rendered SVG paths from assistive tech so the
    // label is the entire announced equivalent.
    <div
      role="img"
      aria-label={`30-day match activity area chart, ${total.toLocaleString("en-US")} matches total, peak ${peak.toLocaleString("en-US")} matches on day ${data.findIndex((d) => d.matches === peak) + 1}.`}
      className="h-[140px] w-full"
    >
      <div aria-hidden="true" className="h-full w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 4, right: 4, bottom: 4, left: 4 }}>
            <defs>
              <linearGradient id="dashboard-area-fill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity={0.35} />
                <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <Tooltip
              cursor={{ stroke: "var(--brand-accent)", strokeOpacity: 0.4, strokeWidth: 1 }}
              contentStyle={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--scrim-light-08, rgba(255,255,255,0.08))",
                borderRadius: "0.5rem",
                fontSize: "11px",
                fontFamily: "var(--font-mono)",
              }}
              labelStyle={{ color: "var(--text-tertiary)" }}
              itemStyle={{ color: "var(--brand-accent)" }}
              formatter={(value) => [`${value as number}`, "Matches"]}
              labelFormatter={(label) => `Day ${label as number}`}
            />
            <Area
              type="monotone"
              dataKey="matches"
              stroke="var(--brand-accent)"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="url(#dashboard-area-fill)"
              animationDuration={reduced ? 0 : 1200}
              animationEasing="ease-out"
              isAnimationActive={!reduced}
              activeDot={{ r: 4, fill: "var(--brand-accent)", stroke: "var(--brand-accent)", strokeOpacity: 0.25, strokeWidth: 8 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
