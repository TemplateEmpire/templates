import React from "react";
import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ROUTES, VEHICLES, DRIVERS } from "@/lib/mock-data";
import { formatDistance } from "@/lib/utils";
import { Clock, Truck, User, CheckCircle2, Circle, Navigation2 } from "lucide-react";

export const metadata: Metadata = {
  title: "Route Planner",
  description: "Plan, monitor and optimise fleet routes in real-time.",
};

const STOP_STATUS_ICONS: Record<"completed" | "pending" | "skipped", React.ReactElement> = {
  completed: <CheckCircle2 className="size-3.5 text-[var(--status-delivered-text)]" aria-hidden="true" />,
  pending: <Circle className="size-3.5 text-[var(--text-tertiary)]" aria-hidden="true" />,
  skipped: <Circle className="size-3.5 text-[var(--text-tertiary)] opacity-40" aria-hidden="true" />,
};

export default function RoutesPage() {
  const activeRoutes = ROUTES.filter((r) => r.status === "active" || r.status === "planned");

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1
            className="font-bold text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-2xl)" }}
          >
            Route Planner
          </h1>
          <p className="text-sm text-[var(--text-tertiary)] mt-0.5">
            {ROUTES.length} routes · {activeRoutes.length} active
          </p>
        </div>
        <div className="flex gap-2">
          <Badge variant="blue">{activeRoutes.length} Active</Badge>
          <Badge variant="default">{ROUTES.filter((r) => r.status === "completed").length} Completed</Badge>
        </div>
      </div>

      {/* Route Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {ROUTES.map((route) => {
          const vehicle = VEHICLES.find((v) => v.id === route.vehicleId);
          const driver = DRIVERS.find((d) => d.id === route.driverId);
          const completedStops = route.stops.filter((s) => s.status === "completed").length;

          return (
            <div
              key={route.id}
              className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 space-y-4"
            >
              {/* Route header */}
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h2
                      className="font-semibold text-[var(--text-primary)]"
                      style={{ fontSize: "var(--fs-base)" }}
                    >
                      {route.name}
                    </h2>
                    <span className="font-mono text-xs text-[var(--text-tertiary)]">{route.id}</span>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
                    <span className="flex items-center gap-1">
                      {route.stops[0]?.address ?? "-"} → {route.stops[route.stops.length - 1]?.address ?? "-"}
                    </span>
                  </div>
                </div>
                <Badge
                  variant={
                    route.status === "active" ? "blue" :
                    route.status === "completed" ? "success" : "outline"
                  }
                >
                  {route.status.charAt(0).toUpperCase() + route.status.slice(1)}
                </Badge>
              </div>

              {/* Progress */}
              <div className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-[var(--text-secondary)]">
                    {completedStops} of {route.stops.length} stops completed
                  </span>
                  <span className="font-mono text-[var(--text-tertiary)]">{route.progressPercent}%</span>
                </div>
                <Progress
                  value={route.progressPercent}
                  variant={route.status === "active" ? "blue" : "success"}
                />
              </div>

              {/* Stats row */}
              <div className="flex flex-wrap gap-4 text-xs text-[var(--text-secondary)] pt-1 border-t border-[var(--border-subtle)]">
                <span className="flex items-center gap-1.5">
                  <Clock className="size-3 text-[var(--text-tertiary)]" aria-hidden="true" />
                  {route.estimatedDurationMin}min estimated
                </span>
                <span className="flex items-center gap-1.5">
                  <Navigation2 className="size-3 text-[var(--text-tertiary)]" aria-hidden="true" />
                  {formatDistance(route.totalDistanceKm)}
                </span>
                {driver && (
                  <span className="flex items-center gap-1.5">
                    <User className="size-3 text-[var(--text-tertiary)]" aria-hidden="true" />
                    {driver.name}
                  </span>
                )}
                {vehicle && (
                  <span className="flex items-center gap-1.5">
                    <Truck className="size-3 text-[var(--text-tertiary)]" aria-hidden="true" />
                    {vehicle.id}
                  </span>
                )}
              </div>

              {/* Stops list */}
              <div className="space-y-2">
                <p className="text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wide">
                  Stops
                </p>
                <ol className="space-y-2">
                  {route.stops.map((stop) => (
                    <li key={stop.order} className="flex items-start gap-2.5">
                      <span className="flex-shrink-0 mt-0.5">
                        {STOP_STATUS_ICONS[stop.status]}
                      </span>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <p className={`text-xs font-medium truncate ${
                            stop.status === "completed"
                              ? "text-[var(--text-tertiary)] line-through"
                              : stop.status === "skipped"
                              ? "text-[var(--text-tertiary)] opacity-50"
                              : "text-[var(--text-secondary)]"
                          }`}>
                            {stop.order}. {stop.address}
                          </p>
                          {stop.eta && (
                            <span className="font-mono text-xs text-[var(--text-tertiary)] flex-shrink-0">
                              {stop.eta}
                            </span>
                          )}
                        </div>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
