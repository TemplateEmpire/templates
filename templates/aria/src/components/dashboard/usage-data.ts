/* DEMO_CONTENT */
/*
 * Demo seed data for the usage dashboard: synthetic daily token counts,
 * cost figures, and projections. Replace with your real telemetry source.
 * Model labels follow `SITE_CONFIG.name` so a brand rename cascades here.
 * MODEL_USAGE colour/ring classes reference the --model-* OKLCH tokens
 * declared in globals.css via Tailwind arbitrary-value syntax (bg-[var(...)]).
 * Chart series in the model-comparison view also read CSS variables directly.
 */
import { SITE_CONFIG } from "@/lib/site-config";

export const MODEL_USAGE = [
  { name: `${SITE_CONFIG.name} Pro`, provider: SITE_CONFIG.name, tokens: 128_400, cost: 128.40, pct: 42, color: "bg-[var(--model-emerald)]", ring: "ring-[var(--model-emerald)]/30" },
  { name: `${SITE_CONFIG.name} Reason`, provider: SITE_CONFIG.name, tokens: 94_200, cost: 94.20, pct: 31, color: "bg-[var(--model-violet)]", ring: "ring-[var(--model-violet)]/30" },
  { name: `${SITE_CONFIG.name} Fast`, provider: SITE_CONFIG.name, tokens: 54_800, cost: 16.44, pct: 18, color: "bg-[var(--model-blue)]", ring: "ring-[var(--model-blue)]/30" },
  { name: `${SITE_CONFIG.name} Vision`, provider: SITE_CONFIG.name, tokens: 27_600, cost: 13.80, pct: 9, color: "bg-[var(--model-amber)]", ring: "ring-[var(--model-amber)]/30" },
];

export const DAILY_USAGE = [
  { date: "Feb 26", tokens: 8200, cost: 8.94 },
  { date: "Feb 27", tokens: 12400, cost: 13.52 },
  { date: "Feb 28", tokens: 9800, cost: 10.68 },
  { date: "Mar 1", tokens: 15600, cost: 17.00 },
  { date: "Mar 2", tokens: 11200, cost: 12.21 },
  { date: "Mar 3", tokens: 14800, cost: 16.13 },
  { date: "Mar 4", tokens: 10200, cost: 11.12 },
];

export const HOURLY_PEAKS = [
  { hour: "00", value: 5 },  { hour: "02", value: 3 },
  { hour: "04", value: 2 },  { hour: "06", value: 8 },
  { hour: "08", value: 35 }, { hour: "10", value: 62 },
  { hour: "12", value: 48 }, { hour: "14", value: 71 },
  { hour: "16", value: 58 }, { hour: "18", value: 42 },
  { hour: "20", value: 25 }, { hour: "22", value: 12 },
];

export const ALERTS = [
  { id: 1, label: "Token quota (80%)", threshold: "80% of 500k tokens", triggered: true, enabled: true },
  { id: 2, label: "Monthly cost limit", threshold: "$350.00 / month", triggered: false, enabled: true },
  { id: 3, label: "Rate limit warning", threshold: "90% of 10k req/min", triggered: false, enabled: true },
  { id: 4, label: "Single request cost", threshold: "$5.00 per request", triggered: false, enabled: false },
];

export const QUOTA = { used: 305_000, limit: 500_000 };
export const COST_TOTAL = 284.50;
export const COST_PROJECTED = 412.80;
export const RATE_LIMIT = { current: 4200, max: 10_000 };
export const DATE_RANGES = ["24h", "7d", "30d", "90d"] as const;

export const maxDailyTokens = Math.max(1, ...DAILY_USAGE.map((d) => d.tokens));
export const maxHourly = Math.max(1, ...HOURLY_PEAKS.map((h) => h.value));

/* SVG trend line path for draw animation */
export const chartLineD = DAILY_USAGE.length > 0 ? DAILY_USAGE.map((d, i) => {
  const x = ((i + 0.5) / DAILY_USAGE.length) * 100;
  const y = ((200 - 24 - (d.tokens / maxDailyTokens) * 180) / 200) * 100;
  return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
}).join(" ") : "";

export const chartAreaD = DAILY_USAGE.length > 0
  ? `${chartLineD} L${((DAILY_USAGE.length - 0.5) / DAILY_USAGE.length * 100).toFixed(1)},100 L${(0.5 / DAILY_USAGE.length * 100).toFixed(1)},100 Z`
  : "";

export function getQuotaBarColor(pct: number): string {
  if (pct >= 90) return "bg-severity-error";
  if (pct >= 80) return "bg-severity-warning";
  return "bg-(--brand-accent)";
}
