import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { VehicleStatusBadge } from "@/components/app/vehicle-status-badge";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { VEHICLES, DRIVERS } from "@/lib/mock-data";
import { formatRelativeDate } from "@/lib/utils";
import { Fuel, Truck, Gauge } from "lucide-react";

export const metadata: Metadata = {
  title: "Vehicles",
  description: "View and manage all vehicles in your fleet.",
};

export default function VehiclesPage() {
  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title="Vehicles"
        description={`${VEHICLES.length} vehicles in fleet`}
        aside={
          <div className="flex flex-wrap gap-2">
            <Badge variant="blue">
              {VEHICLES.filter((v) => v.status === "active").length} Active
            </Badge>
            <Badge variant="warning">
              {VEHICLES.filter((v) => v.status === "maintenance").length} Maintenance
            </Badge>
          </div>
        }
      />

      {/* Vehicle cards */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {VEHICLES.map((v) => {
          const driver = DRIVERS.find((d) => d.id === v.driverId);
          return (
            <div key={v.id} className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="size-10 rounded-lg bg-[var(--accent-subtle)] flex items-center justify-center">
                    <Truck className="size-5 text-[var(--accent-text)]" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{v.identifier}</p>
                    <p className="text-xs text-[var(--text-tertiary)] capitalize">{v.type}</p>
                  </div>
                </div>
                <VehicleStatusBadge status={v.status} />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-[var(--border-subtle)]">
                <div>
                  <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Driver</p>
                  <p className="text-sm text-[var(--text-primary)]">{driver?.name ?? "Unassigned"}</p>
                </div>
                <div>
                  <p className="text-xs text-[var(--text-tertiary)] mb-0.5">Route</p>
                  <p className="text-sm text-[var(--text-primary)] font-mono">{v.currentRouteId ?? "None"}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                    <Fuel className="size-3" aria-hidden="true" /> Fuel
                  </span>
                  <span className="font-mono text-[var(--text-tertiary)]">{v.fuelPercent}%</span>
                </div>
                <Progress value={v.fuelPercent} variant={v.fuelPercent < 20 ? "danger" : v.fuelPercent < 40 ? "warning" : "default"} size="sm" />
              </div>

              <div className="flex items-center justify-between text-xs text-[var(--text-tertiary)] pt-2 border-t border-[var(--border-subtle)]">
                <span className="flex items-center gap-1">
                  <Gauge className="size-3" aria-hidden="true" />
                  {(v.odometer / 1000).toFixed(0)}k km
                </span>
                <span>Updated {formatRelativeDate(v.lastUpdate)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
