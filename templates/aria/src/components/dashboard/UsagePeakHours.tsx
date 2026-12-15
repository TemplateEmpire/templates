"use client";

import { useState } from "react";
import { motion } from "motion/react";

import { Info } from "lucide-react";
import { HOURLY_PEAKS, maxHourly } from "@/components/dashboard/usage-data";
import { useMotionPreference } from "@/hooks/use-motion-preference";

export function UsagePeakHours() {
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);
  const { motionEnabled } = useMotionPreference();
  const prefersReduced = !motionEnabled;

  return (
    <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
      <div className="mb-6">
        <h2 className="font-semibold text-(--text-primary)">Peak Hours</h2>
        <p className="text-xs text-(--text-tertiary)">Request volume by hour (UTC)</p>
      </div>
      <div className="flex items-end gap-1.5" style={{ height: 120 }}>
        {HOURLY_PEAKS.map((h, i) => (
          <div
            key={h.hour}
            className="flex flex-1 flex-col items-center gap-1.5 rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
            role="img"
            // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex
            tabIndex={0}
            aria-label={`${h.hour}:00 UTC, ${h.value} requests`}
            onMouseEnter={() => setHoveredHour(i)}
            onMouseLeave={() => setHoveredHour(null)}
            onFocus={() => setHoveredHour(i)}
            onBlur={() => setHoveredHour(null)}
          >
            <div className="relative w-full">
              {hoveredHour === i && (
                <div className="absolute -top-10 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-lg bg-(--bg-elevated) px-2.5 py-1.5 text-center text-xs shadow-lg">
                  <p className="font-medium text-(--text-primary)">{h.value} req</p>
                  <p className="text-(--text-tertiary)">{h.hour}:00 UTC</p>
                </div>
              )}
              <motion.div
                className={`relative w-full rounded-md transition-colors ${
                  hoveredHour === i ? "bg-(--brand-accent)/40" : "bg-(--brand-accent)/20"
                }`}
                style={{ height: `${(h.value / maxHourly) * 100}px`, transformOrigin: "bottom" }}
                initial={prefersReduced ? false : { scaleY: 0 }}
                whileInView={prefersReduced ? undefined : { scaleY: 1 }}
                viewport={prefersReduced ? undefined : { once: true }}
                transition={prefersReduced ? { duration: 0 } : { duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.05 + i * 0.04 }}
              >
                <div
                  className={`absolute inset-x-0 bottom-0 rounded-md transition-all ${
                    hoveredHour === i ? "bg-(--brand-accent)" : "bg-(--brand-accent)/60"
                  }`}
                  style={{ height: `${(h.value / maxHourly) * 100 * 0.7}px` }}
                />
              </motion.div>
            </div>
            <span className="text-xs text-(--text-tertiary)">{h.hour}</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center gap-2 rounded-xl bg-severity-info/5 px-3 py-2">
        <Info className="h-3.5 w-3.5 shrink-0 text-severity-info" />
        <p className="text-xs text-severity-info/80">Peak usage at 14:00 UTC. Consider pre-caching frequent prompts.</p>
      </div>
    </div>
  );
}
