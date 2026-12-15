/* DEMO_CONTENT
 * Revenue analytics — RevPAR/ADR/occupancy KPIs, occupancy trend, booking
 * source donut, top properties, lead-time distribution.
 */
"use client";

import { TrendingUp, DollarSign, Home } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import {
  OccupancyTrendArea,
  BookingSourceDonut,
  LeadTimeBar,
  TopPropertiesTable,
} from "@/components/dashboard/charts";
import {
  ANALYTICS_KPIS,
  OCCUPANCY_TREND,
  BOOKING_SOURCES,
  TOP_PROPERTIES,
  LEAD_TIME_BUCKETS,
  findProperty,
} from "@/lib/locale-mock-data";

export default function AnalyticsPage() {
  const revPARDelta =
    ((ANALYTICS_KPIS.revPAR - ANALYTICS_KPIS.revPARPriorPeriod) /
      ANALYTICS_KPIS.revPARPriorPeriod) *
    100;
  const ADRDelta =
    ((ANALYTICS_KPIS.ADR - ANALYTICS_KPIS.ADRPriorPeriod) /
      ANALYTICS_KPIS.ADRPriorPeriod) *
    100;
  const occupancyDelta =
    ((ANALYTICS_KPIS.occupancyPct - ANALYTICS_KPIS.occupancyPriorPct) /
      ANALYTICS_KPIS.occupancyPriorPct) *
    100;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      {/* Header */}
      <header>
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
          Distribution
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] md:text-3xl">
          Analytics
        </h1>
        <p className="mt-1 text-sm text-[var(--text-tertiary)]">
          Last 30 days · vs prior period
        </p>
      </header>

      {/* Headline KPIs */}
      <section
        aria-label="Revenue KPIs vs prior period"
        className="grid gap-4 sm:grid-cols-3"
      >
        <StatCard
          label="RevPAR"
          value={ANALYTICS_KPIS.revPAR}
          prefix="$"
          icon={TrendingUp}
          sub={`vs $${ANALYTICS_KPIS.revPARPriorPeriod} prior period`}
          trend={{ deltaPct: revPARDelta }}
        />
        <StatCard
          label="ADR"
          value={ANALYTICS_KPIS.ADR}
          prefix="$"
          icon={DollarSign}
          sub={`vs $${ANALYTICS_KPIS.ADRPriorPeriod} prior period`}
          trend={{ deltaPct: ADRDelta }}
        />
        <StatCard
          label="Occupancy"
          value={ANALYTICS_KPIS.occupancyPct}
          suffix="%"
          icon={Home}
          sub={`vs ${ANALYTICS_KPIS.occupancyPriorPct}% prior period`}
          trend={{ deltaPct: occupancyDelta }}
        />
      </section>

      {/* Trend + booking source */}
      <div className="grid gap-4 lg:grid-cols-[2fr_1fr]">
        <section
          aria-labelledby="occupancy-90-heading"
          className="rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-6"
        >
          <h2
            id="occupancy-90-heading"
            className="mb-4 text-base font-semibold text-[var(--text-primary)]"
          >
            Occupancy trend
          </h2>
          <OccupancyTrendArea data={OCCUPANCY_TREND} height={260} />
        </section>

        <section
          aria-labelledby="booking-source-heading"
          className="rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-6"
        >
          <h2
            id="booking-source-heading"
            className="mb-4 text-base font-semibold text-[var(--text-primary)]"
          >
            Booking source
          </h2>
          <BookingSourceDonut data={BOOKING_SOURCES} height={260} />
        </section>
      </div>

      {/* Top properties + Lead time */}
      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="top-properties-heading">
          <h2
            id="top-properties-heading"
            className="mb-3 text-base font-semibold text-[var(--text-primary)]"
          >
            Top properties · Last 30 days
          </h2>
          <TopPropertiesTable
            data={TOP_PROPERTIES}
            getPropertyName={(id) => findProperty(id)?.name}
          />
        </section>

        <section
          aria-labelledby="lead-time-heading"
          className="rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-6"
        >
          <h2
            id="lead-time-heading"
            className="mb-1 text-base font-semibold text-[var(--text-primary)]"
          >
            Lead time
          </h2>
          <p className="mb-4 text-xs text-[var(--text-tertiary)]">
            Days between booking date and check-in
          </p>
          <LeadTimeBar data={LEAD_TIME_BUCKETS} height={220} />
        </section>
      </div>
    </div>
  );
}
