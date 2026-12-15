"use client";

import { REVENUE_HEATMAP, DAYS_OF_WEEK } from "@/lib/dashboard-data";

const HOURS = Array.from({ length: 24 }, (_, i) => i);

/** Map a 0–10 intensity value to a `color-mix` against the brand accent. */
function cellBg(intensity: number): string {
  if (intensity === 0) return "transparent";
  const pct = Math.min(100, Math.round(intensity * 10));
  return `color-mix(in oklch, var(--brand-accent) ${pct}%, transparent)`;
}

/** Format a 24-hour bucket as a short label (00 / 06 / 12 / 18). */
function hourLabel(h: number): string {
  if (h % 6 !== 0) return "";
  return String(h).padStart(2, "0");
}

/**
 * RevenueHeatmap — 24-hour × 7-day grid of cover-throughput intensity.
 *
 * Cells use `color-mix(brand-accent N%)` so a rebrand cascades automatically.
 * Each row labels its weekday; column labels appear at 0 / 6 / 12 / 18 to
 * keep the grid legible. Hover surfaces an `aria-label` with the precise
 * day + hour for accessibility.
 */
export function RevenueHeatmap() {
  return (
    <div className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6">
      <div className="mb-5">
        <h2 className="text-base font-semibold text-(--text-primary)">Revenue heatmap</h2>
        <p className="mt-0.5 text-xs text-(--text-tertiary)">
          Hour-of-day × day-of-week · last 4 weeks averaged · darker = higher revenue
        </p>
      </div>

      <div className="overflow-x-auto">
        <div className="min-w-[640px]">
          {/* Hour-of-day axis */}
          <div className="ml-12 grid grid-cols-24 gap-px text-[9px] text-(--text-tertiary)" style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}>
            {HOURS.map((h) => (
              <span key={h} className="text-center" aria-hidden="true">
                {hourLabel(h)}
              </span>
            ))}
          </div>

          {/* Rows */}
          <div className="mt-1 flex flex-col gap-px">
            {REVENUE_HEATMAP.map((row, dayIdx) => (
              <div key={DAYS_OF_WEEK[dayIdx]} className="flex items-center">
                <span className="w-12 shrink-0 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">
                  {DAYS_OF_WEEK[dayIdx]}
                </span>
                <div
                  className="grid flex-1 gap-px"
                  style={{ gridTemplateColumns: "repeat(24, minmax(0, 1fr))" }}
                  role="row"
                  aria-label={`${DAYS_OF_WEEK[dayIdx]} hourly revenue`}
                >
                  {row.map((intensity, h) => (
                    <div
                      key={h}
                      role="gridcell"
                      title={`${DAYS_OF_WEEK[dayIdx]} · ${String(h).padStart(2, "0")}:00: intensity ${intensity}/10`}
                      aria-label={`${DAYS_OF_WEEK[dayIdx]} ${String(h).padStart(2, "0")}:00, intensity ${intensity} of 10`}
                      className="aspect-square rounded-sm border border-white/5"
                      style={{ background: cellBg(intensity) }}
                    />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Legend */}
      <div className="mt-5 flex items-center gap-3">
        <span className="text-[10px] uppercase tracking-wider text-(--text-tertiary)">Lower</span>
        <div className="flex gap-px">
          {[1, 3, 5, 7, 9].map((i) => (
            <span
              key={i}
              className="h-3 w-6 rounded-sm border border-white/5"
              style={{ background: cellBg(i) }}
              aria-hidden="true"
            />
          ))}
        </div>
        <span className="text-[10px] uppercase tracking-wider text-(--text-tertiary)">Higher</span>
      </div>
    </div>
  );
}
