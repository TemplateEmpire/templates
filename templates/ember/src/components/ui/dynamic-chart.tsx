"use client";

import { useId } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

interface DataPoint {
  date: string;
  value: number;
}

const DEFAULT_DATA: DataPoint[] = [
  { date: "Mon", value: 30 },
  { date: "Tue", value: 45 },
  { date: "Wed", value: 40 },
  { date: "Thu", value: 65 },
  { date: "Fri", value: 55 },
  { date: "Sat", value: 85 },
  { date: "Sun", value: 92 },
];

function CustomTooltip({
  active,
  payload,
  label,
}: {
  active?: boolean;
  payload?: { value: number }[];
  label?: string;
}) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-(--card) border border-(--border) px-3 py-2 card-shadow text-xs">
      <p className="text-(--muted-fg) mb-0.5">{label}</p>
      <p className="font-semibold text-(--fg)">{payload[0].value.toLocaleString("en-US")}</p>
    </div>
  );
}

export function DynamicChart({ data = DEFAULT_DATA }: { data?: DataPoint[] }) {
  const id = useId();
  const gradientFillId = `chart-fill-${id}`;
  const gradientLineId = `chart-line-${id}`;

  return (
    <div className="w-full h-full min-h-[220px]">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 16, bottom: 0, left: -16 }}>
          <defs>
            <linearGradient id={gradientFillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="var(--primary)" stopOpacity={0.25} />
              <stop offset="100%" stopColor="var(--primary)" stopOpacity={0} />
            </linearGradient>
            <linearGradient id={gradientLineId} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="var(--accent)" />
              <stop offset="50%" stopColor="var(--primary)" />
              <stop offset="100%" stopColor="var(--viz-accent)" />
            </linearGradient>
          </defs>

          <CartesianGrid
            strokeDasharray="4 4"
            stroke="var(--border)"
            vertical={false}
          />

          <XAxis
            dataKey="date"
            tick={{ fill: "var(--muted-fg)", fontSize: 11, fontWeight: 500 }}
            axisLine={false}
            tickLine={false}
            dy={8}
          />

          <YAxis
            tick={{ fill: "var(--muted-fg)", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={32}
          />

          <Tooltip
            content={<CustomTooltip />}
            cursor={{ stroke: "var(--border)", strokeWidth: 1 }}
          />

          <Area
            type="monotone"
            dataKey="value"
            stroke={`url(#${gradientLineId})`}
            strokeWidth={3}
            fill={`url(#${gradientFillId})`}
            dot={{ r: 4, fill: "var(--card)", stroke: "var(--primary)", strokeWidth: 2.5 }}
            activeDot={{ r: 6, fill: "var(--primary)", stroke: "var(--card)", strokeWidth: 2 }}
            animationDuration={1200}
            animationEasing="ease-out"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
