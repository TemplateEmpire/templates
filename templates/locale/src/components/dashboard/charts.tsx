/* charts.tsx — recharts wrappers for the dashboard analytics surfaces.
 *
 * Components:
 *   - OccupancyTrendArea  — 30-day rolling area chart (Overview + Analytics)
 *   - BookingSourceDonut  — channel-mix donut (Analytics)
 *   - LeadTimeBar         — lead-time distribution bar chart (Analytics)
 *   - TopPropertiesTable  — top-N ranking table (Analytics + Overview)
 *
 * All chart components honour `prefers-reduced-motion` by disabling recharts'
 * internal animation. Colours come from CSS tokens via `var(--token)` strings
 * which recharts forwards to inline SVG fill/stroke attributes — they resolve
 * at paint time so dark/light theme switches "just work" without a remount.
 */
"use client";

import { useMemo } from "react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type {
  OccupancyTrendPoint,
  BookingSourceSlice,
  LeadTimeBucket,
  TopProperty,
  ChannelId,
} from "@/lib/locale-mock-data";

const CHANNEL_LABEL: Record<ChannelId, string> = {
  airbnb: "Airbnb",
  booking: "Booking.com",
  vrbo: "VRBO",
  expedia: "Expedia",
  direct: "Direct",
};

/* recharts injects fill/stroke as inline attrs. Using `var(--token)` strings
 * resolves at SVG paint time (Chrome 79+ / Firefox 67+ / Safari 9.1+ — well
 * inside the kit's browserslist). The grid/text fallbacks are short and let
 * the chart render the moment React commits, before tokens hydrate. */
const TOKEN_BRAND = "var(--brand-accent)";
const TOKEN_GRID = "var(--border-subtle)";
const TOKEN_TEXT_2 = "var(--text-secondary)";
const TOKEN_TEXT_3 = "var(--text-tertiary)";
const TOKEN_BG_SURFACE = "var(--bg-surface)";

/* Channel colour palette mapped via severity tokens for visual consistency
 * with the rest of the kit. */
const CHANNEL_COLOUR: Record<ChannelId, string> = {
  airbnb: "var(--severity-success)",
  booking: "var(--severity-info)",
  vrbo: "var(--severity-warning)",
  expedia: "var(--chart-2)",
  direct: TOKEN_BRAND,
};

// ── Tooltip ────────────────────────────────────────────────────────

/* recharts v3 passes the content callback an active flag, a payload array
 * with one entry per series, and an optional label (the X-axis category).
 * We use a locally-typed shape because recharts' TooltipProps generic doesn't
 * surface payload/label on its public typedef in v3. */
interface TokenTooltipProps {
  active?: boolean;
  payload?: Array<{
    name?: string | number;
    value?: number | string;
    color?: string;
  }>;
  label?: string | number;
  suffix?: string;
}

function TokenTooltip({ active, payload, label, suffix = "" }: TokenTooltipProps) {
  if (!active || !payload?.length) return null;
  return (
    <div
      className="rounded-lg border px-3 py-2 text-xs shadow-lg"
      style={{
        background: TOKEN_BG_SURFACE,
        borderColor: "var(--border-primary)",
        color: "var(--text-primary)",
      }}
    >
      {label !== undefined && (
        <p className="mb-1 text-[10px] font-semibold uppercase tracking-widest" style={{ color: TOKEN_TEXT_3 }}>
          {String(label)}
        </p>
      )}
      {payload.map((p, i) => (
        <p key={i} className="flex items-center gap-2 tabular-nums">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ background: typeof p.color === "string" ? p.color : TOKEN_BRAND }}
            aria-hidden="true"
          />
          <span style={{ color: TOKEN_TEXT_2 }}>{p.name}:</span>
          <span className="font-semibold">
            {p.value}
            {suffix}
          </span>
        </p>
      ))}
    </div>
  );
}

// ── Occupancy trend (area chart) ───────────────────────────────────

interface OccupancyTrendAreaProps {
  data: OccupancyTrendPoint[];
  height?: number;
}

export function OccupancyTrendArea({ data, height = 220 }: OccupancyTrendAreaProps) {
  const reduce = useReducedMotion();
  const formattedData = useMemo(
    () =>
      data.map((d) => ({
        date: new Date(`${d.date}T00:00:00Z`).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          timeZone: "UTC",
        }),
        occupancy: d.occupancyPct,
      })),
    [data],
  );

  return (
    <div style={{ width: "100%", height }} role="img" aria-label="Occupancy trend over the last 30 days">
      <ResponsiveContainer>
        <AreaChart data={formattedData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="occupancyFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={TOKEN_BRAND} stopOpacity={0.45} />
              <stop offset="100%" stopColor={TOKEN_BRAND} stopOpacity={0.02} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="date"
            tickLine={false}
            axisLine={{ stroke: TOKEN_GRID }}
            tick={{ fill: TOKEN_TEXT_3, fontSize: 10 }}
            interval="preserveStartEnd"
            minTickGap={24}
          />
          <YAxis
            domain={[0, 100]}
            tickLine={false}
            axisLine={{ stroke: TOKEN_GRID }}
            tick={{ fill: TOKEN_TEXT_3, fontSize: 10 }}
            tickFormatter={(v) => `${v}%`}
            width={36}
          />
          <Tooltip content={<TokenTooltip suffix="%" />} cursor={{ stroke: TOKEN_GRID, strokeDasharray: "3 3" }} />
          <Area
            type="monotone"
            dataKey="occupancy"
            name="Occupancy"
            stroke={TOKEN_BRAND}
            strokeWidth={2}
            fill="url(#occupancyFill)"
            isAnimationActive={!reduce}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Booking source donut ───────────────────────────────────────────

interface BookingSourceDonutProps {
  data: BookingSourceSlice[];
  height?: number;
}

export function BookingSourceDonut({ data, height = 220 }: BookingSourceDonutProps) {
  const reduce = useReducedMotion();
  const totalRevenue = useMemo(() => data.reduce((acc, slice) => acc + slice.amount, 0), [data]);

  const formattedData = data.map((d) => ({
    name: CHANNEL_LABEL[d.channel],
    value: d.pct,
    amount: d.amount,
    fill: CHANNEL_COLOUR[d.channel],
  }));

  return (
    <div style={{ width: "100%", height }} className="relative" role="img" aria-label="Booking source breakdown by channel">
      <ResponsiveContainer>
        <PieChart>
          <Pie
            data={formattedData}
            innerRadius={60}
            outerRadius={90}
            paddingAngle={2}
            dataKey="value"
            isAnimationActive={!reduce}
          >
            {formattedData.map((entry, i) => (
              <Cell key={`cell-${i}`} fill={entry.fill} stroke={TOKEN_BG_SURFACE} strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip content={<TokenTooltip suffix="%" />} />
        </PieChart>
      </ResponsiveContainer>
      {/* Centre label — total revenue */}
      <div
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center"
        aria-hidden="true"
      >
        <span className="text-[10px] font-semibold uppercase tracking-widest" style={{ color: TOKEN_TEXT_3 }}>
          Total
        </span>
        <span className="font-display text-xl font-normal text-[var(--text-primary)] tabular-nums">
          ${(totalRevenue / 1000).toFixed(1)}K
        </span>
      </div>
    </div>
  );
}

// ── Lead-time bar chart ────────────────────────────────────────────

interface LeadTimeBarProps {
  data: LeadTimeBucket[];
  height?: number;
}

export function LeadTimeBar({ data, height = 220 }: LeadTimeBarProps) {
  const reduce = useReducedMotion();
  return (
    <div style={{ width: "100%", height }} role="img" aria-label="Booking distribution by lead time">
      <ResponsiveContainer>
        <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
          <XAxis
            dataKey="label"
            tickLine={false}
            axisLine={{ stroke: TOKEN_GRID }}
            tick={{ fill: TOKEN_TEXT_3, fontSize: 10 }}
          />
          <YAxis
            tickLine={false}
            axisLine={{ stroke: TOKEN_GRID }}
            tick={{ fill: TOKEN_TEXT_3, fontSize: 10 }}
            width={28}
          />
          <Tooltip content={<TokenTooltip />} cursor={{ fill: "color-mix(in srgb, var(--brand-accent) 8%, transparent)" }} />
          <Bar dataKey="bookings" name="Bookings" fill={TOKEN_BRAND} radius={[6, 6, 0, 0]} isAnimationActive={!reduce} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Top properties table ───────────────────────────────────────────

interface TopPropertiesTableProps {
  data: TopProperty[];
  /** Resolver from propertyId to display name. */
  getPropertyName: (id: string) => string | undefined;
  /** Currency symbol prefix on revenue. Default "$". */
  currencySymbol?: string;
}

export function TopPropertiesTable({
  data,
  getPropertyName,
  currencySymbol = "$",
}: TopPropertiesTableProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-white/8 bg-[var(--bg-surface)]">
      <table className="w-full text-sm">
        <caption className="sr-only">Top-revenue properties for the period</caption>
        <thead>
          <tr className="border-b border-white/8 text-left">
            <th scope="col" className="w-12 px-4 py-3 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
              #
            </th>
            <th scope="col" className="px-4 py-3 text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
              Property
            </th>
            <th scope="col" className="px-4 py-3 text-right text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
              Revenue
            </th>
            <th scope="col" className="px-4 py-3 text-right text-[10px] font-semibold uppercase tracking-widest text-[var(--text-tertiary)]">
              Occupancy
            </th>
          </tr>
        </thead>
        <tbody>
          {data.map((row) => {
            const name = getPropertyName(row.propertyId) ?? row.propertyId;
            return (
              <tr
                key={row.propertyId}
                className="border-b border-white/6 last:border-0 hover:bg-[var(--bg-elevated)]"
              >
                <td className="px-4 py-3 font-mono text-xs text-[var(--text-tertiary)] tabular-nums">
                  {row.rank}
                </td>
                <td className="px-4 py-3 text-[var(--text-primary)]">{name}</td>
                <td className="px-4 py-3 text-right font-medium tabular-nums text-[var(--text-primary)]">
                  {currencySymbol}
                  {row.revenue.toLocaleString("en-US")}
                </td>
                <td className="px-4 py-3 text-right">
                  <span
                    className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold"
                    style={{
                      color: "var(--brand-accent-text)",
                      background: "color-mix(in srgb, var(--brand-accent) 10%, transparent)",
                    }}
                  >
                    {row.occupancyPct}%
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
