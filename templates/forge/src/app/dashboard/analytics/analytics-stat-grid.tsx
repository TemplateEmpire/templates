import { StatCard } from "@/components/sections/analytics-charts";

type StatCardConfig = {
  label: string;
  rawValue: number;
  fmt: (v: number) => string;
  change: string;
  positive: boolean;
  spark: number[];
  delay: number;
};

const STAT_CARDS: StatCardConfig[] = [
  {
    label: "Total Requests",
    rawValue: 1200000,
    fmt: (v: number) => (v >= 999500 ? `${(v / 1000000).toFixed(1)}M` : `${Math.round(v / 1000)}K`),
    change: "+12.3%",
    positive: true,
    spark: [40, 55, 48, 62, 58, 71, 83],
    delay: 0.05,
  },
  {
    label: "Throughput",
    rawValue: 4200,
    fmt: (v: number) => `${(v / 1000).toFixed(1)}K/min`,
    change: "+8.7%",
    positive: true,
    spark: [3100, 3400, 3800, 3600, 3900, 4100, 4200],
    delay: 0.09,
  },
  {
    label: "Error Rate",
    rawValue: 0.4,
    fmt: (v: number) => `${v.toFixed(1)}%`,
    change: "-0.2%",
    positive: true,
    spark: [1.2, 0.9, 1.1, 0.8, 0.6, 0.5, 0.4],
    delay: 0.13,
  },
  {
    label: "p50 Latency",
    rawValue: 18,
    fmt: (v: number) => `${Math.round(v)}ms`,
    change: "-3ms",
    positive: true,
    spark: [24, 22, 21, 20, 19, 18, 18],
    delay: 0.21,
  },
  {
    label: "p95 Latency",
    rawValue: 61,
    fmt: (v: number) => `${Math.round(v)}ms`,
    change: "+4ms",
    positive: false,
    spark: [52, 55, 58, 54, 60, 63, 61],
    delay: 0.29,
  },
  {
    label: "p99 Latency",
    rawValue: 142,
    fmt: (v: number) => `${Math.round(v)}ms`,
    change: "+8ms",
    positive: false,
    spark: [118, 125, 130, 128, 135, 140, 142],
    delay: 0.37,
  },
];

export function AnalyticsStatGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
      {STAT_CARDS.map((card) => (
        <StatCard key={card.label} {...card} />
      ))}
    </div>
  );
}
