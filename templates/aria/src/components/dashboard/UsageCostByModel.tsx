"use client";

import { useState } from "react";
import { motion } from "motion/react";

import { MODEL_USAGE, COST_TOTAL } from "@/components/dashboard/usage-data";
import { useMotionPreference } from "@/hooks/use-motion-preference";

export function UsageCostByModel() {
  const [hoveredSegment, setHoveredSegment] = useState<number | null>(null);
  const { motionEnabled } = useMotionPreference();
  const prefersReduced = !motionEnabled;
  const chartSummary = MODEL_USAGE
    .map((model) => `${model.name}: ${model.pct}% of spend, $${model.cost.toFixed(2)}`)
    .join("; ");

  return (
    <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
      <div className="mb-6">
        <h2 className="font-semibold text-(--text-primary)">Cost by Model</h2>
        <p className="text-xs text-(--text-tertiary)">Breakdown of spend per model</p>
      </div>

      <div className="relative mb-6" role="group" aria-label={`Cost by model. ${chartSummary}.`}>
        <div className="flex h-3 overflow-hidden rounded-full bg-(--glass-5)">
          {MODEL_USAGE.map((m, i) => (
            <motion.div
              key={m.name}
              className={`${m.color} transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)`}
              tabIndex={0}
              role="img"
              aria-label={`${m.name}: ${m.pct}% of spend, $${m.cost.toFixed(2)}, ${(m.tokens / 1000).toFixed(1)}k tokens`}
              style={{ width: `${m.pct}%`, transformOrigin: "left" }}
              initial={prefersReduced ? false : { scaleX: 0 }}
              whileInView={prefersReduced ? undefined : { scaleX: 1 }}
              viewport={prefersReduced ? undefined : { once: true }}
              transition={prefersReduced ? { duration: 0 } : { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.15 + i * 0.08 }}
              onMouseEnter={() => setHoveredSegment(i)}
              onMouseLeave={() => setHoveredSegment(null)}
              onFocus={() => setHoveredSegment(i)}
              onBlur={() => setHoveredSegment(null)}
            />
          ))}
        </div>
        {hoveredSegment !== null && (() => {
          const seg = MODEL_USAGE[hoveredSegment]!;
          const leftPct = MODEL_USAGE.slice(0, hoveredSegment).reduce((s, x) => s + x.pct, 0) + seg.pct / 2;
          return (
            <div
              className="pointer-events-none absolute -top-9 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-(--bg-elevated) px-2.5 py-1.5 text-xs shadow-lg"
              style={{ left: `${leftPct}%` }}
            >
              <p className="font-medium text-(--text-primary)">{seg.name}: {seg.pct}%</p>
              <p className="text-(--text-tertiary)">${seg.cost.toFixed(2)}</p>
            </div>
          );
        })()}
      </div>

      <div className="space-y-4">
        {MODEL_USAGE.map((m) => (
          <div key={m.name} className="flex items-center gap-3">
            <div className={`h-2.5 w-2.5 rounded-full ${m.color}`} />
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <span className="text-sm text-(--text-primary)">{m.name}</span>
                <span className="text-xs font-medium text-(--text-secondary)">{m.pct}% - ${m.cost.toFixed(2)}</span>
              </div>
              <div className="mt-1 flex items-center justify-between">
                <span className="text-xs text-(--text-tertiary)">{m.provider}</span>
                <span className="text-xs text-(--text-tertiary)">{(m.tokens / 1000).toFixed(1)}k tokens</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-xl border border-(--glass-5) bg-(--bg-elevated) p-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-(--text-secondary)">Total this month</span>
          <span className="text-sm font-bold text-(--text-primary)">${COST_TOTAL.toFixed(2)}</span>
        </div>
      </div>
    </div>
  );
}
