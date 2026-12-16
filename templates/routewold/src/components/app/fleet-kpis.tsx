"use client";

import { Truck, PackageCheck, Percent, Map } from "lucide-react";
import type { FleetSummary } from "@/lib/mock-data";
import { StatCard } from "@/components/ui/stat-card";

/*
 * Fleet KPI row — uses the shared StatCard primitive so the top-bar
 * animation, count-up, sparkline, and delta pill are consistent with
 * the Dispatch board and any future KPI strips. Sparkline data is
 * deterministic demo data — replace with real 24h / 7d series when
 * wiring to your API.
 */

interface FleetKpisProps {
  summary: FleetSummary;
}

export function FleetKpis({ summary }: FleetKpisProps) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      <StatCard
        label="Active vehicles"
        numericValue={summary.activeVehicles}
        displaySuffix={` / ${summary.totalVehicles}`}
        icon={Truck}
        accent="blue"
        delay={0}
        sparkData={[18, 19, 20, 19, 21, 20, summary.activeVehicles]}
        useLocale={false}
      />
      <StatCard
        label="Deliveries today"
        numericValue={summary.deliveriesToday}
        icon={PackageCheck}
        accent="green"
        delay={0.08}
        delta="+8%"
        deltaDir="up"
        deltaSemantic="up-good"
        sparkData={[120, 132, 128, 140, 135, 148, summary.deliveriesToday]}
      />
      <StatCard
        label="On-time rate"
        numericValue={summary.onTimePercent}
        displaySuffix="%"
        icon={Percent}
        accent={summary.onTimePercent >= 95 ? "green" : "orange"}
        delay={0.16}
        delta="+2pt"
        deltaDir="up"
        deltaSemantic="up-good"
        sparkData={[88, 90, 89, 91, 93, 92, summary.onTimePercent]}
      />
      <StatCard
        label="Distance today"
        numericValue={summary.totalDistanceKmToday}
        displaySuffix=" km"
        icon={Map}
        accent="orange"
        delay={0.24}
        sparkData={[1800, 1950, 2100, 2020, 2180, 2250, summary.totalDistanceKmToday]}
      />
    </div>
  );
}
