"use client";

import { useMemo } from "react";
import {
  AreaChart, Area, PieChart, Pie, Cell,
} from "recharts";
import { useReducedMotion } from "@/lib/motion";

const SPARKLINE_WIDTH = 80;
const SPARKLINE_HEIGHT = 28;
const DONUT_SIZE = 128;

/* ── Sparkline ───────────────────────────────────────────────────── */

export function Sparkline({ data, color }: { data: number[]; color: string }) {
  const chartData = useMemo(() => data.map((v, i) => ({ i, v })), [data]);
  const cssColor = `var(--${color})`;
  /* Recharts drives animation via JS-interpolated SVG attributes, so the
     universal CSS `animation-duration: 0.01ms` reset in globals.css can't
     reach it. Gate it explicitly on prefers-reduced-motion. */
  const prefersReduced = useReducedMotion();

  return (
    <AreaChart
      width={SPARKLINE_WIDTH}
      height={SPARKLINE_HEIGHT}
      data={chartData}
      margin={{ top: 0, right: 0, bottom: 0, left: 0 }}
    >
      <defs>
        <linearGradient id={`spark-${color}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={cssColor} stopOpacity={0.25} />
          <stop offset="100%" stopColor={cssColor} stopOpacity={0} />
        </linearGradient>
      </defs>
      <Area
        type="monotone"
        dataKey="v"
        stroke={cssColor}
        strokeWidth={1.5}
        fill={`url(#spark-${color})`}
        isAnimationActive={!prefersReduced}
        animationDuration={1500}
        animationEasing="ease-out"
      />
    </AreaChart>
  );
}

/* ── Severity Donut ──────────────────────────────────────────────── */

interface DonutProps {
  data: { name: string; value: number }[];
  colors: string[];
}

export function SeverityDonut({ data, colors }: DonutProps) {
  const prefersReduced = useReducedMotion();
  return (
    <PieChart width={DONUT_SIZE} height={DONUT_SIZE}>
      <Pie
        data={data}
        dataKey="value"
        cx="50%" cy="50%"
        innerRadius={42}
        outerRadius={58}
        startAngle={90}
        endAngle={-270}
        strokeWidth={0}
        isAnimationActive={!prefersReduced}
        animationDuration={1200}
        animationEasing="ease-out"
      >
        {colors.map((c, i) => (
          <Cell key={i} fill={c} />
        ))}
      </Pie>
    </PieChart>
  );
}
