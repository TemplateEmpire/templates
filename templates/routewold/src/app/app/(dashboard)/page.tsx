import { Fuel, Navigation2, RefreshCw } from "lucide-react";
import { AlertPanel } from "@/components/app/alert-panel";
import { FleetKpis } from "@/components/app/fleet-kpis";
import { PageHeader } from "@/components/app/page-header";
import { VehicleStatusBadge } from "@/components/app/vehicle-status-badge";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ALERTS, DRIVERS, FLEET_SUMMARY, VEHICLES } from "@/lib/mock-data";
import { formatRelativeDate } from "@/lib/utils";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";

export default function FleetDashboardPage() {
  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title="Fleet Dashboard"
        description={
          <span className="inline-flex items-center gap-1.5">
            <span
              className="inline-block size-2 animate-pulse rounded-full bg-[var(--status-in-transit)]"
              aria-hidden="true"
            />
            Live · updated every 30 seconds
          </span>
        }
        aside={
          <Badge variant="outline">
            {FLEET_SUMMARY.activeVehicles} of {VEHICLES.length} vehicles active
          </Badge>
        }
        actions={
          <Button variant="outline" size="sm">
            <RefreshCw className="size-3.5" aria-hidden="true" />
            Refresh
          </Button>
        }
      />

      <FleetKpis summary={FLEET_SUMMARY} />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1fr)_360px]">
        {/* Fleet Map */}
        <section
          aria-labelledby="live-fleet-map"
          className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 sm:p-6"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2
              id="live-fleet-map"
              className="font-semibold text-[var(--text-primary)]"
              style={{ fontSize: "var(--fs-sm)" }}
            >
              Live Fleet Map
            </h2>
            <span className="font-mono text-[10.5px] uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
              Live · 30s
            </span>
          </div>

          <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)]">
            <svg
              viewBox="0 0 480 280"
              className="h-auto w-full"
              aria-label="Fleet map showing vehicle positions"
              role="img"
            >
              <title>Fleet map showing vehicle positions</title>
              <defs>
                <pattern
                  id="dash-grid"
                  width="40"
                  height="40"
                  patternUnits="userSpaceOnUse"
                >
                  <path
                    d="M 40 0 L 0 0 0 40"
                    fill="none"
                    stroke="var(--border-subtle)"
                    strokeWidth="0.5"
                  />
                </pattern>
              </defs>
              <rect width="480" height="280" fill="url(#dash-grid)" />

              {/* Route lines */}
              <path
                d="M 40 140 Q 120 80 200 120 Q 300 160 400 100"
                fill="none"
                stroke="var(--map-route-active)"
                strokeWidth="1.5"
                strokeDasharray="6 4"
                className="route-animated"
              />
              <path
                d="M 60 200 Q 160 180 260 200 Q 360 220 440 180"
                fill="none"
                stroke="var(--map-route-delayed)"
                strokeWidth="1.5"
                strokeDasharray="6 4"
                className="route-animated"
              />
              <path
                d="M 80 60 Q 200 40 320 80 Q 400 100 440 140"
                fill="none"
                stroke="var(--map-route-active)"
                strokeWidth="1"
                strokeDasharray="4 6"
                className="route-animated"
              />

              {/* Depot */}
              <rect
                x="26"
                y="128"
                width="28"
                height="24"
                rx="4"
                fill="var(--map-node)"
                stroke="var(--status-in-transit-text)"
                strokeWidth="1.5"
              />
              <text
                x="40"
                y="144"
                textAnchor="middle"
                fill="var(--status-in-transit-text)"
                fontSize="8"
                fontFamily="monospace"
                aria-hidden="true"
              >
                HUB
              </text>

              {/* Warehouse */}
              <rect
                x="222"
                y="108"
                width="32"
                height="24"
                rx="4"
                fill="var(--map-node)"
                stroke="var(--border-strong)"
                strokeWidth="1"
              />
              <text
                x="238"
                y="124"
                textAnchor="middle"
                fill="var(--text-tertiary)"
                fontSize="8"
                fontFamily="monospace"
                aria-hidden="true"
              >
                WH
              </text>

              {/* Vehicles */}
              <circle
                cx="155"
                cy="104"
                r="6"
                fill="var(--vehicle-active)"
                className="vehicle-active-pulse"
              />
              <circle
                cx="155"
                cy="104"
                r="10"
                fill="none"
                stroke="var(--status-in-transit-bg)"
                strokeWidth="1"
                className="ping-ring"
              />
              <text
                x="155"
                y="124"
                textAnchor="middle"
                fill="var(--text-tertiary)"
                fontSize="7"
                fontFamily="monospace"
                aria-hidden="true"
              >
                101
              </text>

              <circle
                cx="295"
                cy="148"
                r="6"
                fill="var(--vehicle-active)"
                className="vehicle-active-pulse"
              />
              <circle
                cx="295"
                cy="148"
                r="10"
                fill="none"
                stroke="var(--status-in-transit-bg)"
                strokeWidth="1"
                className="ping-ring"
              />
              <text
                x="295"
                y="168"
                textAnchor="middle"
                fill="var(--text-tertiary)"
                fontSize="7"
                fontFamily="monospace"
                aria-hidden="true"
              >
                102
              </text>

              <circle
                cx="200"
                cy="192"
                r="6"
                fill="var(--vehicle-maintenance)"
                className="vehicle-delayed-pulse"
              />
              <text
                x="200"
                y="212"
                textAnchor="middle"
                fill="var(--status-delayed-text)"
                fontSize="7"
                fontFamily="monospace"
                aria-hidden="true"
              >
                103
              </text>

              <circle
                cx="380"
                cy="95"
                r="6"
                fill="var(--vehicle-active)"
                className="vehicle-active-pulse"
              />
              <text
                x="380"
                y="115"
                textAnchor="middle"
                fill="var(--text-tertiary)"
                fontSize="7"
                fontFamily="monospace"
                aria-hidden="true"
              >
                104
              </text>

              <circle cx="350" cy="205" r="5" fill="var(--vehicle-idle)" />
              <text
                x="350"
                y="222"
                textAnchor="middle"
                fill="var(--text-tertiary)"
                fontSize="7"
                fontFamily="monospace"
                aria-hidden="true"
              >
                105
              </text>

              <circle cx="420" cy="165" r="5" fill="var(--vehicle-maintenance)" />
              <text
                x="420"
                y="182"
                textAnchor="middle"
                fill="var(--text-secondary)"
                fontSize="7"
                fontFamily="monospace"
                aria-hidden="true"
              >
                106
              </text>
            </svg>
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-4">
            {[
              { color: "var(--vehicle-active)", label: "Active" },
              { color: "var(--vehicle-maintenance)", label: "Delayed" },
              { color: "var(--vehicle-idle)", label: "Idle" },
              { color: "var(--vehicle-maintenance)", label: "Maintenance" },
            ].map(({ color, label }) => (
              <span
                key={label}
                className="flex items-center gap-1.5 text-xs text-[var(--text-secondary)]"
              >
                <span
                  className="size-2.5 flex-shrink-0 rounded-full"
                  style={{ backgroundColor: color }}
                  aria-hidden="true"
                />
                {label}
              </span>
            ))}
          </div>
        </section>

        <AlertPanel alerts={ALERTS} />
      </div>

      {/* Vehicle Table */}
      <section
        aria-labelledby="vehicle-fleet"
        className="overflow-hidden rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)]"
      >
        <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-6 py-4">
          <h2
            id="vehicle-fleet"
            className="font-semibold text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-sm)" }}
          >
            Vehicle Fleet
          </h2>
          <span className="text-xs text-[var(--text-tertiary)]">
            {VEHICLES.length} vehicles registered
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="dense-table w-full">
            <thead>
              <tr>
                {["Vehicle", "Status", "Driver", "Route", "Fuel", "Last update"].map(
                  (h) => (
                    <th key={h}>{h}</th>
                  ),
                )}
              </tr>
            </thead>
            <tbody>
              {VEHICLES.map((v) => {
                const driver = DRIVERS.find((d) => d.id === v.driverId);
                return (
                  <tr key={v.id}>
                    <td>
                      <div className="flex items-center gap-2">
                        <Fuel
                          className="size-3.5 flex-shrink-0 text-[var(--text-tertiary)]"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="font-medium text-[var(--text-primary)]">
                            {v.identifier}
                          </p>
                          <p className="text-xs text-[var(--text-tertiary)]">
                            {v.type}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <VehicleStatusBadge status={v.status} />
                    </td>
                    <td className="text-[var(--text-secondary)]">
                      {driver ? (
                        driver.name
                      ) : (
                        <span className="text-[var(--text-tertiary)]">-</span>
                      )}
                    </td>
                    <td>
                      {v.currentRouteId ? (
                        <span className="flex items-center gap-1 text-[var(--text-secondary)]">
                          <Navigation2
                            className="size-3 text-[var(--text-tertiary)]"
                            aria-hidden="true"
                          />
                          <span className="font-mono text-xs">
                            {v.currentRouteId}
                          </span>
                        </span>
                      ) : (
                        <span className="text-[var(--text-tertiary)]">-</span>
                      )}
                    </td>
                    <td>
                      <div className="flex min-w-[96px] items-center gap-2">
                        <Progress
                          value={v.fuelPercent}
                          variant={
                            v.fuelPercent < 20
                              ? "danger"
                              : v.fuelPercent < 40
                                ? "warning"
                                : "default"
                          }
                          size="sm"
                          className="w-16"
                          aria-label={`Fuel level for ${v.identifier}: ${v.fuelPercent}%`}
                        />
                        <span className="font-mono text-xs text-[var(--text-secondary)]">
                          {v.fuelPercent}%
                        </span>
                      </div>
                    </td>
                    <td className="font-mono text-xs text-[var(--text-tertiary)]">
                      {formatRelativeDate(v.lastUpdate)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} />
    </div>
  );
}
