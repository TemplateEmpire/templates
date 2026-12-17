/* DEMO_CONTENT
 * Analytics dashboard for Rift. Per Rift spec: win rate trend line
 * chart; pick/ban or character/class frequency bar chart; team
 * performance radar overlaying two teams; average match duration
 * trend; per-player stat breakdown table with sortable columns.
 *
 * Charts: recharts AreaChart for the two trend lines and a horizontal
 * BarChart for pick rate. RadarOverlay kept as hand-rolled SVG —
 * recharts radar can't render the two-team overlay with our exact
 * styling and the bespoke version is the polished part of the page.
 *
 * Animation: KPI tiles + chart cards stagger-fade in via the canonical
 * `.animate-fade-up` utility (gated on prefers-reduced-motion globally
 * in `globals.css`). KPI numeric values count up through `useCountUp`
 * once each tile enters the viewport.
 */
"use client";

import { TrendingUp, BarChart3, Activity, Clock } from "lucide-react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import {
  Area,
  AreaChart,
  Bar,
  BarChart as RBarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PLAYERS, TIER_COLOUR } from "@/lib/dashboard-data";
import { useCountUp } from "@/hooks/use-count-up";

const WIN_RATE_TREND = [54, 56, 55, 58, 61, 60, 63, 62, 65, 66, 68, 67, 70, 71];

const PICK_RATE = [
  { name: "Apex", rate: 78 },
  { name: "Cypher", rate: 72 },
  { name: "Volta", rate: 68 },
  { name: "Hex", rate: 61 },
  { name: "Vapor", rate: 54 },
  { name: "Quark", rate: 48 },
  { name: "Atlas", rate: 41 },
  { name: "Halo", rate: 35 },
];

const TEAM_RADAR_A = [9.2, 7.8, 8.6, 6.4, 7.1]; // Apex Riders
const TEAM_RADAR_B = [7.4, 8.5, 7.0, 8.1, 6.8]; // Lynx Squadron
const RADAR_AXES = ["AIM", "MOVEMENT", "GAME SENSE", "COMMS", "UTILITY"];

const MATCH_DURATION = [38, 41, 36, 42, 39, 44, 40, 38, 43, 41, 39, 42, 40, 41];

export default function AnalyticsPage() {
  // KPI count-ups. "Most picked" is a name, not a number — render plain.
  const winRate = useCountUp({ end: 63, suffix: "%" });
  const matchesPerDay = useCountUp({ end: 412 });
  const matchDuration = useCountUp({ end: 41, suffix: "m" });

  const KPIS = [
    { icon: TrendingUp, label: "Avg win rate",       countUp: winRate,        text: null as string | null, delta: "+4.2% vs last 30d" },
    { icon: Activity,   label: "Matches / day",      countUp: matchesPerDay,  text: null as string | null, delta: "+18% vs last 30d" },
    { icon: BarChart3,  label: "Most picked",        countUp: null,           text: "Apex" as string | null, delta: "78% pick rate" },
    { icon: Clock,      label: "Avg match duration", countUp: matchDuration,  text: null as string | null, delta: "+2m vs last 30d" },
  ];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header>
        <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
          Analytics
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-(--text-primary) md:text-3xl">
          Performance analytics
        </h1>
        <p className="text-sm text-(--text-tertiary)">
          Win rate trends, pick/ban frequency, team comparison radar, match duration
        </p>
      </header>

      {/* KPI strip */}
      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        {KPIS.map(({ icon: Icon, label, countUp, text, delta }, i) => (
          <div
            key={label}
            className="animate-fade-up relative overflow-hidden rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-5"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div className="mb-3 flex items-center gap-2">
              <Icon className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
              <span className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-(--text-tertiary)">
                {label}
              </span>
            </div>
            <div className="font-display text-2xl font-bold tabular-nums text-(--text-primary)">
              {countUp ? (
                <span ref={countUp.ref}>{countUp.formattedValue}</span>
              ) : (
                text
              )}
            </div>
            <div className="mt-1 text-xs text-(--text-tertiary)">{delta}</div>
          </div>
        ))}
      </section>

      {/* Charts grid */}
      <div className="grid gap-4 lg:grid-cols-2 lg:gap-5">
        {/* Win rate trend */}
        <section
          className="animate-fade-up rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-5"
          style={{ animationDelay: "0.2s" }}
        >
          <div className="mb-1 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--text-primary)">
              Win rate trend
            </h2>
            <span className="font-mono text-xs text-(--text-tertiary)">14 weeks</span>
          </div>
          <p className="mb-4 text-xs text-(--text-tertiary)">Rolling weekly win-rate average</p>
          <TrendArea
            values={WIN_RATE_TREND}
            suffix="%"
            gradientId="win-rate-fill"
            seriesLabel="Win rate"
            ariaLabel={`Win rate trend over 14 weeks, currently ${WIN_RATE_TREND[WIN_RATE_TREND.length - 1]}% from a low of ${Math.min(...WIN_RATE_TREND)}% and a high of ${Math.max(...WIN_RATE_TREND)}%.`}
          />
        </section>

        {/* Pick rate frequency */}
        <section
          className="animate-fade-up rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-5"
          style={{ animationDelay: "0.25s" }}
        >
          <div className="mb-1 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--text-primary)">
              Pick frequency
            </h2>
            <span className="font-mono text-xs text-(--text-tertiary)">Last 30d</span>
          </div>
          <p className="mb-4 text-xs text-(--text-tertiary)">Top picks across competitive matches</p>
          <PickRateBars data={PICK_RATE} />
        </section>

        {/* Team radar overlay */}
        <section
          className="animate-fade-up rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-5"
          style={{ animationDelay: "0.3s" }}
        >
          <div className="mb-1 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--text-primary)">
              Team performance
            </h2>
            <div className="flex items-center gap-3 text-[11px]">
              <span className="flex items-center gap-1.5 font-mono">
                <span className="inline-block h-2 w-2 rounded-full" style={{ background: "var(--brand-accent)" }} />
                APX
              </span>
              <span className="flex items-center gap-1.5 font-mono">
                <span className="inline-block h-2 w-2 rounded-full" style={{ background: "var(--chart-2)" }} />
                LNX
              </span>
            </div>
          </div>
          <p className="mb-4 text-xs text-(--text-tertiary)">Apex Riders vs Lynx Squadron · 5-axis comparison</p>
          <RadarOverlay axes={RADAR_AXES} a={TEAM_RADAR_A} b={TEAM_RADAR_B} />
        </section>

        {/* Match duration trend */}
        <section
          className="animate-fade-up rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-5"
          style={{ animationDelay: "0.35s" }}
        >
          <div className="mb-1 flex items-center justify-between">
            <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--text-primary)">
              Match duration
            </h2>
            <span className="font-mono text-xs text-(--text-tertiary)">14 weeks</span>
          </div>
          <p className="mb-4 text-xs text-(--text-tertiary)">Average length per match (minutes)</p>
          <TrendArea
            values={MATCH_DURATION}
            suffix="m"
            gradientId="match-duration-fill"
            seriesLabel="Match duration"
            ariaLabel={`Average match duration trend over 14 weeks, currently ${MATCH_DURATION[MATCH_DURATION.length - 1]} minutes from a low of ${Math.min(...MATCH_DURATION)} minutes and a high of ${Math.max(...MATCH_DURATION)} minutes.`}
          />
        </section>
      </div>

      {/* Per-player stat breakdown */}
      <section
        className="animate-fade-up overflow-hidden rounded-2xl border border-white/8 bg-(--bg-surface)"
        style={{ animationDelay: "0.4s" }}
      >
        <div className="flex items-center justify-between border-b border-white/8 px-5 py-3">
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--text-primary)">
            Player stat breakdown
          </h2>
          <span className="font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-(--text-tertiary)">
            Top {PLAYERS.length}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr className="border-b border-white/8 text-left">
                {["Player", "Team", "Tier", "Primary", "Score", "Matches", "Win rate"].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-2.5 font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-(--text-tertiary)"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {PLAYERS.map((p, i) => (
                <tr
                  key={p.gamertag}
                  className={`border-b border-white/5 last:border-0 ${i % 2 === 0 ? "bg-transparent" : "bg-white/[0.015]"}`}
                >
                  <td className="px-5 py-2.5 font-display text-sm font-semibold uppercase tracking-wider text-(--text-primary)">
                    {p.gamertag}
                  </td>
                  <td className="px-5 py-2.5 font-mono text-xs text-(--text-secondary)">{p.team}</td>
                  <td className="px-5 py-2.5">
                    <span
                      className="rounded-full border px-2 py-0.5 font-display text-[9px] font-semibold uppercase tracking-[0.15em]"
                      style={{
                        color: TIER_COLOUR[p.tier],
                        background: `color-mix(in oklch, ${TIER_COLOUR[p.tier]} 10%, transparent)`,
                        borderColor: `color-mix(in oklch, ${TIER_COLOUR[p.tier]} 28%, transparent)`,
                      }}
                    >
                      {p.tier}
                    </span>
                  </td>
                  <td className="px-5 py-2.5 font-mono text-sm text-(--text-primary)">
                    <span className="text-(--text-tertiary) text-[10px] uppercase tracking-wider mr-1">
                      {p.primaryStat.label}
                    </span>
                    {p.primaryStat.value}
                  </td>
                  <td className="px-5 py-2.5 font-mono text-sm font-bold text-(--brand-accent)">
                    {p.score.toLocaleString("en-US")}
                  </td>
                  <td className="px-5 py-2.5 font-mono text-xs text-(--text-secondary)">{p.matchesPlayed}</td>
                  <td className="px-5 py-2.5 font-mono text-xs text-(--text-secondary)">
                    {Math.round(p.winRate * 100)}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

/* Recharts AreaChart trend line. Uses --brand-accent and a fade-to-
 * transparent gradient fill, same visual idiom as the previous hand-
 * rolled SVG. ResponsiveContainer fills the card; the chart has no
 * axes — it's a sparkline-style trend visualiser. */
function TrendArea({
  values,
  suffix,
  gradientId,
  seriesLabel,
  ariaLabel,
}: {
  values: readonly number[];
  suffix: string;
  gradientId: string;
  /** Tooltip series name (e.g. "Win rate", "Match duration"). */
  seriesLabel: string;
  /** Accessible name for the chart as a whole. */
  ariaLabel: string;
}) {
  const data = values.map((v, i) => ({ x: i, y: v }));
  // CSS prefers-reduced-motion zeroes `.animate-*` utilities globally but
  // doesn't reach recharts' SVG animation — gate `isAnimationActive`
  // explicitly so reduced-motion users get a static chart.
  const reduced = useReducedMotion();
  return (
    <div role="img" aria-label={ariaLabel} className="h-[160px] w-full">
      <div aria-hidden="true" className="h-full w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 8, right: 32, bottom: 8, left: 8 }}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity={0.3} />
                <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity={0} />
              </linearGradient>
            </defs>
            <XAxis dataKey="x" hide />
            <YAxis hide domain={["dataMin - 2", "dataMax + 2"]} />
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
              formatter={(value) => [`${value as number}${suffix}`, seriesLabel]}
              labelFormatter={(label) => `Week ${(label as number) + 1}`}
            />
            <Area
              type="monotone"
              dataKey="y"
              stroke="var(--brand-accent)"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              fill={`url(#${gradientId})`}
              animationDuration={reduced ? 0 : 1200}
              animationEasing="ease-out"
              isAnimationActive={!reduced}
              activeDot={{ r: 4, fill: "var(--brand-accent)" }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

/* Recharts horizontal bar chart with --brand-accent fill. Default layout
 * is vertical bars (column chart); we want categories on the Y axis and
 * the bar extending along X, so `layout="vertical"` + `<YAxis
 * type="category">` + `<XAxis type="number">`. */
function PickRateBars({ data }: { data: { name: string; rate: number }[] }) {
  const reduced = useReducedMotion();
  const top = data[0];
  return (
    <div
      role="img"
      aria-label={`Pick frequency bar chart: top pick ${top?.name ?? "n/a"} at ${top?.rate ?? 0}%, ${data.length} characters shown.`}
      className="h-[240px] w-full"
    >
      <div aria-hidden="true" className="h-full w-full">
        <ResponsiveContainer width="100%" height="100%">
          <RBarChart
            data={data}
            layout="vertical"
            margin={{ top: 4, right: 32, bottom: 4, left: 0 }}
            barSize={14}
          >
            <defs>
              <linearGradient id="pick-rate-fill" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="var(--brand-accent)" stopOpacity={0.6} />
                <stop offset="100%" stopColor="var(--brand-accent)" stopOpacity={1} />
              </linearGradient>
            </defs>
            <XAxis type="number" hide domain={[0, 100]} />
            <YAxis
              type="category"
              dataKey="name"
              tick={{
                fontSize: 11,
                fill: "var(--text-secondary)",
                fontFamily: "var(--font-display)",
                fontWeight: 600,
              }}
              axisLine={false}
              tickLine={false}
              width={64}
            />
            <Tooltip
              cursor={{ fill: "var(--brand-accent)", fillOpacity: 0.08 }}
              contentStyle={{
                backgroundColor: "var(--bg-surface)",
                border: "1px solid var(--scrim-light-08, rgba(255,255,255,0.08))",
                borderRadius: "0.5rem",
                fontSize: "11px",
                fontFamily: "var(--font-mono)",
              }}
              labelStyle={{ color: "var(--text-tertiary)" }}
              itemStyle={{ color: "var(--brand-accent)" }}
              formatter={(value) => [`${value as number}%`, "Pick rate"]}
            />
            <Bar
              dataKey="rate"
              fill="url(#pick-rate-fill)"
              radius={[4, 4, 4, 4]}
              animationDuration={reduced ? 0 : 1200}
              animationEasing="ease-out"
              isAnimationActive={!reduced}
            />
          </RBarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function RadarOverlay({ axes, a, b }: { axes: string[]; a: number[]; b: number[] }) {
  function pointsForValues(vs: number[]): string {
    const cx = 150, cy = 130, r = 100;
    return vs
      .map((v, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / vs.length;
        const dist = (v / 10) * r;
        return `${(cx + dist * Math.cos(angle)).toFixed(1)},${(cy + dist * Math.sin(angle)).toFixed(1)}`;
      })
      .join(" ");
  }
  return (
    <svg viewBox="0 0 300 260" className="block h-auto w-full max-w-[300px] mx-auto" role="img" aria-label="Team performance radar overlay">
      {[0.25, 0.5, 0.75, 1].map((scale, i) => {
        const ringPoints = [0, 1, 2, 3, 4]
          .map((idx) => {
            const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
            const cx = 150, cy = 130, r = 100 * scale;
            return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
          })
          .join(" ");
        return <polygon key={i} points={ringPoints} fill="none" stroke="var(--radar-grid)" strokeWidth="1" />;
      })}
      <polygon points={pointsForValues(b)} fill="var(--chart-2)" fillOpacity="0.18" stroke="var(--chart-2)" strokeWidth="1.6" />
      <polygon points={pointsForValues(a)} fill="var(--brand-accent)" fillOpacity="0.22" stroke="var(--brand-accent)" strokeWidth="1.8" />
      {axes.map((label, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / 5;
        const cx = 150, cy = 130, r = 122;
        const x = cx + r * Math.cos(angle);
        const y = cy + r * Math.sin(angle);
        return (
          <text
            key={label}
            x={x}
            y={y}
            fontSize="9"
            fontFamily="var(--font-display)"
            fontWeight="700"
            fill="var(--text-secondary)"
            textAnchor="middle"
            dominantBaseline="middle"
            letterSpacing="1.5"
          >
            {label}
          </text>
        );
      })}
    </svg>
  );
}
