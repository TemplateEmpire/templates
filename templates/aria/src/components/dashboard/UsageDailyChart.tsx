"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { DAILY_USAGE } from "@/components/dashboard/usage-data";
import { useMotionPreference } from "@/hooks/use-motion-preference";

const chartData = DAILY_USAGE.map((d) => ({
  date: d.date,
  day: d.date.split(" ")[1] ?? d.date,
  tokens: d.tokens,
  cost: d.cost,
}));

const tokenValues = chartData.map((item) => item.tokens);
const costValues = chartData.map((item) => item.cost);
const tokenMax = Math.max(...tokenValues, 16_000);
const tokenMin = Math.min(...tokenValues, 8_000);
const costMax = Math.max(...costValues);
const animationDuration = 1400;

const axisTickStyle = {
  fill: "var(--text-tertiary)",
  fontSize: 11,
  fontFamily: "inherit",
};

function formatTokens(value: number) {
  return `${Math.round(value / 1000)}k`;
}

interface UsageTooltipProps {
  active?: boolean;
  label?: string | number;
  payload?: ReadonlyArray<{
    dataKey?: string | number | ((obj: unknown) => unknown);
    value?: number | string | ReadonlyArray<number | string>;
  }>;
}

function UsageTooltip({ active, label, payload }: UsageTooltipProps) {
  if (!active || !payload?.length) return null;
  const tokenDatum = payload.find((item) => item.dataKey === "tokens");
  const costDatum = payload.find((item) => item.dataKey === "cost");
  const tokens = typeof tokenDatum?.value === "number" ? tokenDatum.value : Number(tokenDatum?.value);
  const cost = typeof costDatum?.value === "number" ? costDatum.value : Number(costDatum?.value);

  return (
    <div className="rounded-lg border border-(--glass-10) bg-(--bg-elevated) px-3 py-2 text-xs shadow-lg">
      <p className="font-medium text-(--text-primary)">{label}</p>
      {!Number.isNaN(tokens) && (
        <p className="mt-1 text-(--text-secondary)">{tokens.toLocaleString("en-US")} tokens</p>
      )}
      {!Number.isNaN(cost) && (
        <p className="text-[var(--chart-series-2)]">${cost.toFixed(2)} cost</p>
      )}
    </div>
  );
}

export function UsageDailyChart() {
  const { motionEnabled } = useMotionPreference();
  const [mounted, setMounted] = useState(false);
  const total = chartData.reduce((n, d) => n + d.tokens, 0);
  const peak = chartData.reduce(
    (max, d) => (d.tokens > max.tokens ? d : max),
    chartData[0] ?? { date: "", tokens: 0, cost: 0 },
  );
  const totalCost = chartData.reduce((n, d) => n + d.cost, 0);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <div className="min-w-0 rounded-2xl border border-(--glass-5) bg-(--bg-surface) p-6 shadow-[var(--card-shadow)] xl:col-span-2">
      <div className="mb-6 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-semibold text-(--text-primary)">Daily Token Usage</h2>
          <p className="text-xs text-(--text-tertiary)">Tokens consumed per day with cost bars</p>
        </div>
        <div className="flex shrink-0 items-center gap-4 text-xs text-(--text-tertiary)">
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-[var(--chart-series-1)]" /> Tokens
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-sm bg-[var(--chart-series-2)]" /> Cost
          </span>
        </div>
      </div>

      <div
        className="h-[300px] min-w-0 w-full"
        role="img"
        aria-label={`Daily token usage over ${chartData.length} days. Total ${total.toLocaleString("en-US")} tokens, peak ${peak.tokens.toLocaleString("en-US")} on ${peak.date}. Total cost $${totalCost.toFixed(2)}.`}
      >
        {mounted ? (
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart
              data={chartData}
              margin={{ top: 16, right: 10, left: 8, bottom: 4 }}
            >
              <defs>
                <linearGradient id="dailyCostBars" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-series-2)" stopOpacity={0.46} />
                  <stop offset="100%" stopColor="var(--chart-series-2)" stopOpacity={0.10} />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="var(--border-subtle)"
                strokeDasharray="2 7"
                strokeOpacity={0.9}
                vertical={false}
              />
              <XAxis
                dataKey="day"
                axisLine={false}
                dy={8}
                tick={axisTickStyle}
                tickLine={false}
              />
              <YAxis
                yAxisId="tokens"
                axisLine={false}
                domain={[Math.max(0, tokenMin - 800), tokenMax + 800]}
                ticks={[8_000, 10_000, 12_000, 14_000, 16_000]}
                tick={axisTickStyle}
                tickFormatter={formatTokens}
                tickMargin={8}
                tickLine={false}
                width={52}
              />
              <YAxis
                yAxisId="cost"
                hide
                domain={[0, costMax + 2]}
              />
              <Tooltip
                content={(props) => (
                  <UsageTooltip
                    active={props.active}
                    label={typeof props.label === "string" || typeof props.label === "number" ? props.label : undefined}
                    payload={props.payload}
                  />
                )}
                cursor={{ stroke: "var(--chart-series-2)", strokeWidth: 1, strokeOpacity: 0.34, strokeDasharray: "3 5" }}
              />
              <Bar
                yAxisId="cost"
                dataKey="cost"
                fill="url(#dailyCostBars)"
                radius={[5, 5, 0, 0]}
                barSize={18}
                isAnimationActive={motionEnabled}
                animationDuration={animationDuration}
                animationEasing="ease-out"
              />
              <Line
                yAxisId="tokens"
                type="monotone"
                dataKey="tokens"
                stroke="var(--chart-series-1)"
                strokeWidth={2.25}
                dot={{ r: 3.25, fill: "var(--bg-surface)", stroke: "var(--chart-series-1)", strokeWidth: 2 }}
                activeDot={{ r: 4.75, fill: "var(--bg-surface)", stroke: "var(--chart-series-1)", strokeWidth: 2.5 }}
                isAnimationActive={motionEnabled}
                animationDuration={animationDuration}
                animationEasing="ease-out"
              />
            </ComposedChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full rounded-xl bg-(--bg-elevated)" aria-hidden="true" />
        )}
      </div>
    </div>
  );
}
