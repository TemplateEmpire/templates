/* DEMO_CONTENT
 * Locale dashboard overview. Wires StatCards, OccupancyTrendArea, and the
 * compact PropertyCard rail to the mock dataset in src/lib/locale-mock-data.ts.
 */
"use client";

import { LogIn, LogOut, Home, Wifi, MessageSquare, BarChart3 } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { OccupancyTrendArea } from "@/components/dashboard/charts";
import { PropertyCard } from "@/components/dashboard/PropertyCard";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";
import {
  OVERVIEW_KPIS,
  OCCUPANCY_TREND,
  PROPERTIES,
  todaysCheckIns,
  todaysCheckOuts,
  findGuest,
  findProperty,
} from "@/lib/locale-mock-data";

export default function DashboardOverviewPage() {
  const checkIns = todaysCheckIns();
  const checkOuts = todaysCheckOuts();
  const revenueDeltaPct =
    ((OVERVIEW_KPIS.revenueMTD - OVERVIEW_KPIS.revenuePriorMonthSamePeriod) /
      OVERVIEW_KPIS.revenuePriorMonthSamePeriod) *
    100;

  // Property health rail — show 6 most-occupied properties (compact mode)
  const topByOccupancy = [...PROPERTIES]
    .filter((p) => p.status === "Active")
    .sort((a, b) => b.occupancyPct - a.occupancyPct)
    .slice(0, 6);

  return (
    <div className="flex flex-col gap-8">
      {/* Welcome header */}
      <header className="flex flex-col gap-1">
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
          Overview
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] md:text-3xl">
          Tonight at a glance
        </h1>
        <p className="text-sm text-[var(--text-tertiary)]">
          Operations · {PROPERTIES.length} properties · 5 channels
        </p>
      </header>

      {/* KPI row */}
      <section aria-label="Tonight's KPIs" className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Occupancy tonight"
          value={OVERVIEW_KPIS.occupancyTonight}
          suffix="%"
          icon={Home}
          sub="Across active properties"
        />
        <StatCard
          label="Revenue · MTD"
          value={OVERVIEW_KPIS.revenueMTD}
          prefix="$"
          icon={BarChart3}
          sub={`vs $${OVERVIEW_KPIS.revenuePriorMonthSamePeriod.toLocaleString("en-US")} prior`}
          trend={{ deltaPct: revenueDeltaPct, positiveIsGood: true }}
        />
        <StatCard
          label="Check-ins today"
          value={OVERVIEW_KPIS.checkInsToday}
          icon={LogIn}
          sub={`${OVERVIEW_KPIS.checkOutsToday} check-outs by 11am`}
        />
        <StatCard
          label="Unanswered messages"
          value={OVERVIEW_KPIS.unansweredMessages}
          icon={MessageSquare}
          sub="From guest threads"
        />
      </section>

      {/* Occupancy trend */}
      <section
        aria-labelledby="occupancy-trend-heading"
        className="rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-6"
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2
              id="occupancy-trend-heading"
              className="text-base font-semibold text-[var(--text-primary)]"
            >
              30-day occupancy trend
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
              Rolling average across all active properties
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-accent)]/30 bg-[var(--brand-accent)]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[var(--brand-accent-text)]">
            <Wifi className="h-3 w-3" aria-hidden="true" />
            Live
          </span>
        </div>
        <OccupancyTrendArea data={OCCUPANCY_TREND} height={240} />
      </section>

      {/* Property health rail + Today's gates */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Property health */}
        <section aria-labelledby="property-health-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2
              id="property-health-heading"
              className="text-base font-semibold text-[var(--text-primary)]"
            >
              Property health
            </h2>
            <a
              href="/dashboard/properties/"
              className="text-xs font-medium text-[var(--brand-accent-text)] hover:text-[var(--brand-accent-hover)]"
            >
              View all →
            </a>
          </div>
          <div className="flex flex-col gap-2">
            {topByOccupancy.map((property) => (
              <PropertyCard key={property.id} property={property} compact />
            ))}
          </div>
        </section>

        {/* Today's check-ins / check-outs */}
        <section aria-labelledby="todays-gates-heading" className="flex flex-col gap-4">
          <h2
            id="todays-gates-heading"
            className="text-base font-semibold text-[var(--text-primary)]"
          >
            Today
          </h2>

          {/* Check-ins */}
          <div className="rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-4">
            <div className="mb-3 flex items-center gap-2">
              <LogIn className="h-4 w-4 text-[var(--severity-success)]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Check-ins ({checkIns.length})
              </h3>
            </div>
            {checkIns.length === 0 ? (
              <p className="text-xs text-[var(--text-tertiary)]">None scheduled</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {checkIns.map((r) => {
                  const guest = findGuest(r.guestId);
                  const property = findProperty(r.propertyId);
                  return (
                    <li
                      key={r.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-deep)] px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                          {guest ? `${guest.firstName} ${guest.lastName}` : "Guest"}
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-tertiary)]">
                          {property?.name ?? r.propertyId}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-[var(--text-tertiary)]">
                        {r.guests} guests
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          {/* Check-outs */}
          <div className="rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-4">
            <div className="mb-3 flex items-center gap-2">
              <LogOut className="h-4 w-4 text-[var(--severity-info)]" aria-hidden="true" />
              <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                Check-outs ({checkOuts.length})
              </h3>
            </div>
            {checkOuts.length === 0 ? (
              <p className="text-xs text-[var(--text-tertiary)]">None scheduled</p>
            ) : (
              <ul className="flex flex-col gap-2">
                {checkOuts.map((r) => {
                  const guest = findGuest(r.guestId);
                  const property = findProperty(r.propertyId);
                  return (
                    <li
                      key={r.id}
                      className="flex items-center justify-between gap-2 rounded-lg bg-[var(--bg-deep)] px-3 py-2"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-xs font-medium text-[var(--text-primary)]">
                          {guest ? `${guest.firstName} ${guest.lastName}` : "Guest"}
                        </p>
                        <p className="truncate text-[11px] text-[var(--text-tertiary)]">
                          {property?.name ?? r.propertyId}
                        </p>
                      </div>
                      <span className="shrink-0 text-[11px] text-[var(--text-tertiary)]">
                        {r.guests} guests
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>
      </div>

      <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
    </div>
  );
}
