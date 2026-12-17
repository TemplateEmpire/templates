"use client";

import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { MONTHLY_EMISSIONS } from "@/lib/emissions-data";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

const SCOPE_COLORS = {
  scope1: "var(--scope-1)",
  scope2: "var(--scope-2)",
  scope3: "var(--scope-3)",
} as const;

const tooltipStyle = {
  backgroundColor: "var(--popover)",
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "var(--border)",
  borderRadius: 8,
};

function formatValue(v: unknown): string {
  return `${Number(v).toLocaleString("en-US")} tCO₂e`;
}

export function EmissionsChart() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const isInView = useInView(wrapperRef, { once: true, amount: 0.15 });
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      ref={wrapperRef}
      className="h-[260px] w-full"
      initial={{ opacity: 0 }}
      animate={isInView ? { opacity: 1 } : { opacity: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.6 }}
    >
      <ResponsiveContainer width="100%" height="100%" minWidth={1} aria-label="Monthly emissions trend">
        <AreaChart
          data={MONTHLY_EMISSIONS}
          margin={{ top: 14, right: 32, bottom: 0, left: 0 }}
        >
          <CartesianGrid strokeDasharray="4 4" strokeOpacity={0.3} />
          <XAxis
            dataKey="month"
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
          />
          <YAxis
            tick={{ fontSize: 11 }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v: number) =>
              v === 0 ? "0" : `${v / 1000}k`
            }
            domain={[0, 3000]}
            ticks={[0, 750, 1500, 2250, 3000]}
            width={44}
          />
          <Tooltip
            contentStyle={tooltipStyle}
            formatter={(v, name) => [
              formatValue(v as number),
              name === "scope3"
                ? "Scope 3"
                : name === "scope2"
                  ? "Scope 2"
                  : "Scope 1",
            ]}
            labelFormatter={(label) => `${String(label)} 2024\u201325`}
          />
          <Area
            type="monotone"
            dataKey="scope3"
            stackId="1"
            stroke={SCOPE_COLORS.scope3}
            fill={SCOPE_COLORS.scope3}
            fillOpacity={0.18}
            strokeWidth={2}
            isAnimationActive={!shouldReduceMotion}
            animationDuration={1400}
          />
          <Area
            type="monotone"
            dataKey="scope2"
            stackId="1"
            stroke={SCOPE_COLORS.scope2}
            fill={SCOPE_COLORS.scope2}
            fillOpacity={0.18}
            strokeWidth={2}
            isAnimationActive={!shouldReduceMotion}
            animationDuration={1400}
          />
          <Area
            type="monotone"
            dataKey="scope1"
            stackId="1"
            stroke={SCOPE_COLORS.scope1}
            fill={SCOPE_COLORS.scope1}
            fillOpacity={0.18}
            strokeWidth={2}
            isAnimationActive={!shouldReduceMotion}
            animationDuration={1400}
          />
        </AreaChart>
      </ResponsiveContainer>

      {/* Visually-hidden accessible table \u2014 presents the same data for screen readers */}
      <div className="sr-only"><table aria-label="Monthly emissions data (tCO\u2082e)">
        <caption>Monthly Scope 1, 2 and 3 emissions, Jan to Dec 2024\u201325</caption>
        <thead>
          <tr>
            <th scope="col">Month</th>
            <th scope="col">Scope 1 (tCO\u2082e)</th>
            <th scope="col">Scope 2 (tCO\u2082e)</th>
            <th scope="col">Scope 3 (tCO\u2082e)</th>
            <th scope="col">Total (tCO\u2082e)</th>
          </tr>
        </thead>
        <tbody>
          {MONTHLY_EMISSIONS.map((row) => (
            <tr key={row.month}>
              <th scope="row">{row.month}</th>
              <td>{row.scope1.toLocaleString("en-US")}</td>
              <td>{row.scope2.toLocaleString("en-US")}</td>
              <td>{row.scope3.toLocaleString("en-US")}</td>
              <td>{(row.scope1 + row.scope2 + row.scope3).toLocaleString("en-US")}</td>
            </tr>
          ))}
        </tbody>
      </table></div>
    </motion.div>
  );
}
