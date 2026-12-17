"use client";

import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

// Deterministic pseudo-random jitter in [0, 1) seeded by the two cell
// indices. Using Math.random() at module scope would run once at build
// (baked into the prerendered HTML) and again on the client, desyncing
// the two and triggering a hydration mismatch. A stable index hash keeps
// the organic look while rendering identically on server and client.
const jitter = (a: number, b: number): number => {
  const s = Math.sin(a * 127.1 + b * 311.7) * 43758.5453;
  return s - Math.floor(s);
};

// Generate fake retention data. 8 cohorts, 7 days.
const MOCK_DATA = Array.from({ length: 8 }, (_, cohortIdx) => {
  return Array.from({ length: 7 }, (_, dayIdx) => {
    // Dropoff curve
    const retention = Math.max(10, 100 - (dayIdx * 12) - (cohortIdx * 2) + jitter(cohortIdx, dayIdx) * 15);
    return Math.min(100, retention);
  });
});

export function HeatmapChart() {
  const prefersReducedMotion = useReducedMotion();
  const canAnimate = prefersReducedMotion === false;
  const maxValue = 100;

  // Determine color based on retention value. Opacity is capped at 0.7 so
  // the cell fill always stays background-dominant (a light tint in light
  // mode, a dark tint in dark mode) rather than reaching the mid-luminance
  // band where neither white nor dark text clears WCAG 4.5:1. This lets the
  // label use the theme foreground token (var(--fg)) — dark ink on the light
  // cells in light mode, near-white on the dark cells in dark mode — which is
  // verified >= 5:1 across the whole 0.1–0.7 range in BOTH themes, and is
  // CSS-driven so it reacts to the theme without any hydration mismatch.
  const getColor = (val: number) => {
    const opacity = (val / maxValue) * 0.6 + 0.1; // 0.1 to 0.7
    return `color-mix(in srgb, var(--primary) ${Math.round(opacity * 100)}%, transparent)`;
  };

  return (
    <div className="w-full flex flex-col h-full font-mono text-[10px] md:text-xs text-(--muted-fg)">
      
      {/* Map Header */}
      <div className="flex items-end mb-2 h-6 pl-16">
        {["Day 0", "Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6"].map((d) => (
          <div key={d} className="flex-1 text-center font-semibold">
            {d}
          </div>
        ))}
      </div>

      {/* Map Body */}
      <div className="flex-1 flex flex-col gap-1.5 md:gap-2">
        {MOCK_DATA.map((cohort, cIdx) => (
          <div key={cIdx} className="flex-1 flex items-center gap-2">
            <div className="w-14 shrink-0 font-semibold text-right">
              Week {8 - cIdx}
            </div>
            {cohort.map((val, dIdx) => (
              <motion.div
                key={dIdx}
                initial={canAnimate ? { scale: 0.9, opacity: 0 } : false}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ 
                  delay: (cIdx * 0.05) + (dIdx * 0.03), 
                  duration: 0.4, 
                  ease: "easeOut" 
                }}
                className="flex-1 h-full min-h-[28px] md:min-h-[36px] rounded-md md:rounded-lg flex items-center justify-center font-bold relative group cursor-crosshair overflow-hidden"
                style={{ backgroundColor: getColor(val), color: "var(--fg)" }}
              >
                {/* Subtle highlight overlay */}
                <div className="absolute inset-0 bg-white/0 group-hover:bg-white/20 transition-colors" />
                
                {/* Tooltip on hover */}
                <div className="opacity-0 group-hover:opacity-100 absolute -top-8 bg-(--fg) text-(--bg) px-2 py-1 rounded shadow-xl pointer-events-none transition-opacity font-sans text-xs whitespace-nowrap z-50">
                  {val.toFixed(1)}% Retained
                </div>

                {val > 40 ? `${val.toFixed(0)}%` : ""}
              </motion.div>
            ))}
          </div>
        ))}
      </div>
      
      {/* Legend */}
      <div className="flex items-center justify-end gap-2 mt-6 h-4">
        <span>Low</span>
        <div
          className="w-32 h-2 rounded-full"
          style={{
            backgroundImage:
              "linear-gradient(to right, color-mix(in srgb, var(--primary) 10%, transparent), color-mix(in srgb, var(--primary) 70%, transparent))",
          }}
        />
        <span>High</span>
      </div>

    </div>
  );
}
