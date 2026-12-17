/* Branded Recharts wrappers — animated, dark-mode aware, brand-coloured.
 * Use these in any dashboard page that needs a chart. */
"use client";

import {
  AreaChart, Area, BarChart, Bar, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer,
} from "recharts";
import { useIsMobile } from "@/hooks/use-is-mobile";

const ANIMATION_DURATION = 1400;

const AXIS_TICK_STYLE = {
  fill: "var(--text-tertiary)",
  fontSize: 10,
  fontFamily: "inherit",
};

interface BrandedTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: number | string | ReadonlyArray<number | string> }>;
  label?: string | number;
  valuePrefix?: string;
  valueSuffix?: string;
  valueFormat?: (n: number) => string;
}

function BrandedTooltip({ active, payload, label, valuePrefix = "", valueSuffix = "", valueFormat }: BrandedTooltipProps) {
  if (!active || !payload?.length) return null;
  const datum = payload[0];
  if (!datum || datum.value == null || Array.isArray(datum.value)) return null;
  const num = typeof datum.value === "number" ? datum.value : Number(datum.value);
  if (isNaN(num)) return null;
  const formatted = valueFormat ? valueFormat(num) : `${valuePrefix}${num.toLocaleString("en-US")}${valueSuffix}`;
  return (
    <div className="rounded-lg border border-tint/10 bg-(--bg-surface) px-3 py-2 shadow-2xl">
      <p className="text-[10px] font-semibold uppercase tracking-widest text-(--text-tertiary)">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-semibold" style={{ color: "var(--brand-accent-text)" }}>
        {formatted}
      </p>
    </div>
  );
}

// ─── Area chart (for revenue / trends over time) ──────────────────────────

interface AreaChartProps {
  data: Array<Record<string, unknown>>;
  xKey: string;
  yKey: string;
  height?: number;
  valuePrefix?: string;
  valueSuffix?: string;
  yFormat?: (n: number) => string;
}

export function BrandedAreaChart({
  data, xKey, yKey, height = 220, valuePrefix = "", valueSuffix = "", yFormat,
}: AreaChartProps) {
  const isMobile = useIsMobile();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="brand-area-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity={0.55} />
            <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border-subtle)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey={xKey}
          tickLine={false}
          axisLine={false}
          tick={AXIS_TICK_STYLE}
          dy={6}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={AXIS_TICK_STYLE}
          tickFormatter={yFormat ?? ((n: number) => `${valuePrefix}${n}${valueSuffix}`)}
          width={48}
        />
        <Tooltip
          cursor={{ stroke: "var(--brand-accent)", strokeWidth: 1, strokeOpacity: 0.4 }}
          content={(p) => (
            <BrandedTooltip
              active={p.active}
              payload={p.payload}
              label={typeof p.label === "string" || typeof p.label === "number" ? p.label : undefined}
              valuePrefix={valuePrefix}
              valueSuffix={valueSuffix}
              valueFormat={yFormat}
            />
          )}
        />
        <Area
          type="monotone"
          dataKey={yKey}
          stroke="var(--brand-accent)"
          strokeWidth={2}
          fill="url(#brand-area-gradient)"
          isAnimationActive={!isMobile}
          animationDuration={ANIMATION_DURATION}
          animationEasing="ease-out"
          activeDot={{ r: 4, fill: "var(--brand-accent)", stroke: "var(--bg-deep)", strokeWidth: 2 }}
        />
      </AreaChart>
    </ResponsiveContainer>
  );
}

// ─── Bar chart (for weekly hours, etc.) ────────────────────────────────────

interface BarChartProps {
  data: Array<Record<string, unknown>>;
  xKey: string;
  yKey: string;
  height?: number;
  valuePrefix?: string;
  valueSuffix?: string;
  /** Index of bar to highlight in accent (e.g. today). -1 for none. */
  highlightIndex?: number;
  yFormat?: (n: number) => string;
}

export function BrandedBarChart({
  data, xKey, yKey, height = 200,
  valuePrefix = "", valueSuffix = "",
  highlightIndex = -1, yFormat,
}: BarChartProps) {
  const isMobile = useIsMobile();
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} margin={{ top: 12, right: 8, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="brand-bar-gradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity={0.85} />
            <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity={0.35} />
          </linearGradient>
          <linearGradient id="brand-bar-gradient-muted" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity={0.4} />
            <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity={0.12} />
          </linearGradient>
        </defs>
        <CartesianGrid stroke="var(--border-subtle)" strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey={xKey}
          tickLine={false}
          axisLine={false}
          tick={AXIS_TICK_STYLE}
          dy={6}
        />
        <YAxis
          tickLine={false}
          axisLine={false}
          tick={AXIS_TICK_STYLE}
          tickFormatter={yFormat ?? ((n: number) => `${valuePrefix}${n}${valueSuffix}`)}
          width={40}
        />
        <Tooltip
          cursor={{ fill: "rgb(255 255 255 / 0.04)" }}
          content={(p) => (
            <BrandedTooltip
              active={p.active}
              payload={p.payload}
              label={typeof p.label === "string" || typeof p.label === "number" ? p.label : undefined}
              valuePrefix={valuePrefix}
              valueSuffix={valueSuffix}
              valueFormat={yFormat}
            />
          )}
        />
        <Bar
          dataKey={yKey}
          radius={[6, 6, 0, 0]}
          isAnimationActive={!isMobile}
          animationDuration={ANIMATION_DURATION}
          animationEasing="ease-out"
        >
          {data.map((_, i) => (
            <Cell
              key={i}
              fill={i === highlightIndex ? "url(#brand-bar-gradient)" : "url(#brand-bar-gradient-muted)"}
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

// ─── Horizontal bar (for revenue-by-client style lists) ────────────────────

interface HorizontalBarProps {
  label: string;
  value: number;
  max: number;
  valuePrefix?: string;
  valueSuffix?: string;
  delay?: number;
}

export function HorizontalBar({
  label, value, max, valuePrefix = "$", valueSuffix = "", delay = 0,
}: HorizontalBarProps) {
  const isMobile = useIsMobile();
  const pct = Math.min(100, (value / max) * 100);
  return (
    <div className="grid grid-cols-12 items-center gap-4">
      <span className="col-span-3 truncate text-sm text-(--text-secondary)">{label}</span>
      <div className="col-span-7">
        <div className="h-5 overflow-hidden rounded-full bg-tint/5">
          <div
            className="h-full rounded-full"
            style={{
              width: `${pct}%`,
              background: "linear-gradient(to right, color-mix(in oklch, var(--brand-accent) 75%, transparent), var(--brand-accent))",
              transformOrigin: "left center",
              animation: isMobile ? undefined : `bar-grow 1100ms ${delay}ms cubic-bezier(0.22, 1, 0.36, 1) both`,
            }}
          />
        </div>
      </div>
      <span className="col-span-2 text-right text-sm font-semibold text-(--text-primary) tabular-nums">
        {valuePrefix}
        {value.toLocaleString("en-US")}
        {valueSuffix}
      </span>
    </div>
  );
}
