"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Activity, Clock, AlertCircle, Globe } from "lucide-react";
import { HOURLY, LABELS, HOURLY_MAX, TOP_ENDPOINTS, REGIONS } from "@/components/sections/analytics-charts";
import { AnalyticsStatGrid } from "@/app/dashboard/analytics/analytics-stat-grid";

/* DEMO_CONTENT */

type TimeRange = "7d" | "30d" | "90d";

export default function AnalyticsPage() {
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const [timeRange, setTimeRange] = useState<TimeRange>("7d");
  const prefersReduced = useReducedMotion();
  const rangeLabel = {
    "7d": "Last 7 days",
    "30d": "Last 30 days",
    "90d": "Last 90 days",
  }[timeRange];

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 10 }}
        animate={prefersReduced ? undefined : { opacity: 1, y: 0 }}
        transition={prefersReduced ? undefined : { duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="flex items-center justify-between"
      >
        <div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">Analytics</h1>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">Performance and usage metrics for your project.</p>
        </div>
        <select
          aria-label="Time range"
          value={timeRange}
          onChange={(event) => setTimeRange(event.target.value as TimeRange)}
          className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs text-[var(--text-secondary)] focus:outline-none focus-visible:border-[var(--brand-accent)] focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
        >
          <option value="7d">Last 7 days</option>
          <option value="30d">Last 30 days</option>
          <option value="90d">Last 90 days</option>
        </select>
      </motion.div>

      <AnalyticsStatGrid />

      {/* Request volume chart */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 16 }}
        animate={prefersReduced ? undefined : { opacity: 1, y: 0 }}
        transition={prefersReduced ? undefined : { duration: 0.5, delay: 0.38, ease: [0.22, 1, 0.36, 1] }}
        className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5"
      >
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <motion.div
              animate={prefersReduced ? { opacity: 1 } : { opacity: [1, 0.35, 1] }}
              transition={prefersReduced ? { duration: 0 } : { duration: 2, repeat: Infinity }}
            >
              <Activity className="h-4 w-4 text-[var(--brand-accent)]" />
            </motion.div>
            <span className="text-sm font-medium text-[var(--text-primary)]">Request volume</span>
            <span className="flex items-center gap-1.5 rounded-full bg-[var(--status-success)]/8 px-2 py-0.5 text-[10px] font-medium text-[var(--status-success)]">
              <motion.span
                className="inline-block h-1.5 w-1.5 rounded-full bg-[var(--status-success)]"
                animate={prefersReduced ? { opacity: 1 } : { opacity: [1, 0.15, 1] }}
                transition={prefersReduced ? { duration: 0 } : { duration: 1.4, repeat: Infinity }}
              />
              Live
            </span>
          </div>
          <span className="text-xs text-[var(--text-tertiary)]">Requests / hour - {rangeLabel}</span>
        </div>

        <ul className="sr-only" aria-label="Hourly request counts">
          {HOURLY.map((v, i) => (
            <li key={`hourly-${String(i)}`}>
              {String(i).padStart(2, "0")}:00 - {v} requests
            </li>
          ))}
        </ul>

        <div className="flex h-32 items-end gap-0.5">
          {HOURLY.map((v, i) => (
            <div
              key={i}
              className="relative flex flex-1 items-end focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand-accent)]"
              style={{ height: "100%" }}
              role="img"
              // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
              tabIndex={0}
              aria-label={`${String(i).padStart(2, "0")}:00, ${v} requests`}
              onMouseEnter={() => setHoveredHour(i)}
              onMouseLeave={() => setHoveredHour(null)}
              onFocus={() => setHoveredHour(i)}
              onBlur={() => setHoveredHour(null)}
            >
              {hoveredHour === i && (
                <div className="absolute -top-10 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-md bg-[var(--bg-elevated)] px-2 py-1 text-[10px] shadow-lg">
                  <p className="font-medium text-[var(--text-primary)]">{v} req</p>
                  <p className="text-[var(--text-tertiary)]">{String(i).padStart(2, "0")}:00</p>
                </div>
              )}
              <motion.div
                className="w-full rounded-sm"
                style={{
                  height: `${(v / HOURLY_MAX) * 100}%`,
                  backgroundColor: "var(--brand-accent)",
                  transformOrigin: "bottom",
                }}
                initial={prefersReduced ? false : { scaleY: 0, opacity: 0 }}
                animate={prefersReduced ? undefined : { scaleY: 1, opacity: 0.65 }}
                whileHover={prefersReduced ? undefined : { opacity: 1, scaleX: 1.1 }}
                transition={
                  prefersReduced
                    ? undefined
                    : {
                        duration: 0.65,
                        delay: 0.5 + i * 0.03,
                        ease: [0.22, 1, 0.36, 1],
                      }
                }
              />
            </div>
          ))}
        </div>
        <div className="mt-1 flex justify-between">
          {LABELS.map((l, i) => (
            <span key={i} className="w-0 text-center text-[9px] text-[var(--text-tertiary)]">
              {l}
            </span>
          ))}
        </div>
      </motion.div>

      <div className="grid gap-4 lg:grid-cols-2">
        {/* Top endpoints */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={prefersReduced ? undefined : { opacity: 1, y: 0 }}
          transition={prefersReduced ? undefined : { duration: 0.5, delay: 0.48, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5"
        >
          <div className="mb-4 flex items-center gap-2">
            <Clock className="h-4 w-4 text-[var(--brand-accent)]" />
            <span className="text-sm font-medium text-[var(--text-primary)]">Top endpoints</span>
          </div>
          <div className="space-y-3.5">
            {TOP_ENDPOINTS.map((ep, i) => (
              <motion.div
                key={ep.path}
                initial={prefersReduced ? false : { opacity: 0, x: -10 }}
                animate={prefersReduced ? undefined : { opacity: 1, x: 0 }}
                transition={prefersReduced ? undefined : { duration: 0.35, delay: 0.52 + i * 0.07 }}
              >
                <div className="mb-1.5 flex items-center justify-between">
                  <code className="text-xs text-[var(--text-secondary)]">{ep.path}</code>
                  <div className="flex items-center gap-3 text-xs text-[var(--text-tertiary)]">
                    <span className="font-mono">{ep.p95}</span>
                    <span>{ep.count}</span>
                  </div>
                </div>
                <div className="h-1 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <motion.div
                    className="h-full rounded-full origin-left"
                    style={{
                      backgroundColor: ep.color,
                      opacity: 0.75,
                      width: `${ep.pct}%`,
                    }}
                    initial={prefersReduced ? false : { scaleX: 0 }}
                    animate={prefersReduced ? undefined : { scaleX: 1 }}
                    transition={
                      prefersReduced
                        ? undefined
                        : {
                            duration: 1.0,
                            delay: 0.57 + i * 0.09,
                            ease: [0.22, 1, 0.36, 1],
                          }
                    }
                  />
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Region distribution */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 16 }}
          animate={prefersReduced ? undefined : { opacity: 1, y: 0 }}
          transition={prefersReduced ? undefined : { duration: 0.5, delay: 0.52, ease: [0.22, 1, 0.36, 1] }}
          className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5"
        >
          <div className="mb-4 flex items-center gap-2">
            <Globe className="h-4 w-4 text-[var(--brand-accent)]" />
            <span className="text-sm font-medium text-[var(--text-primary)]">Traffic by region</span>
          </div>
          <div className="space-y-3">
            {REGIONS.map((r, i) => (
              <motion.div
                key={r.name}
                initial={prefersReduced ? false : { opacity: 0, x: 10 }}
                animate={prefersReduced ? undefined : { opacity: 1, x: 0 }}
                transition={prefersReduced ? undefined : { duration: 0.35, delay: 0.56 + i * 0.07 }}
              >
                <div className="mb-1 flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">{r.name}</span>
                  <motion.span
                    className="tabular-nums text-[var(--text-tertiary)]"
                    initial={prefersReduced ? false : { opacity: 0 }}
                    animate={prefersReduced ? undefined : { opacity: 1 }}
                    transition={prefersReduced ? undefined : { delay: 0.75 + i * 0.07 }}
                  >
                    {r.pct}%
                  </motion.span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                  <motion.div
                    className="h-full rounded-full origin-left"
                    style={{ backgroundColor: r.color, width: `${r.pct}%` }}
                    initial={prefersReduced ? false : { scaleX: 0 }}
                    animate={prefersReduced ? undefined : { scaleX: 1 }}
                    transition={
                      prefersReduced
                        ? undefined
                        : {
                            duration: 1.1,
                            delay: 0.62 + i * 0.09,
                            ease: [0.22, 1, 0.36, 1],
                          }
                    }
                  />
                </div>
              </motion.div>
            ))}
          </div>
          <motion.div
            initial={prefersReduced ? false : { opacity: 0 }}
            animate={prefersReduced ? undefined : { opacity: 1 }}
            transition={prefersReduced ? undefined : { delay: 1.1 }}
            className="mt-4 rounded-md bg-[var(--bg-elevated)] p-3 text-xs text-[var(--text-tertiary)]"
          >
            <AlertCircle className="mb-1 inline h-3 w-3" /> Traffic served from 18 edge regions. Upgrade to Enterprise for region-specific
            routing.
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}
