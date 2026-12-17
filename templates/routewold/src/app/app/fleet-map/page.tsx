import type { Metadata } from "next";
import { PageHeader } from "@/components/app/page-header";
import { Badge } from "@/components/ui/badge";
import { VEHICLES, DRIVERS } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Fleet Map",
  description: "Live fleet map with real-time vehicle positions.",
};

export default function FleetMapPage() {
  const activeCount = VEHICLES.filter((v) => v.status === "active").length;

  return (
    <div className="space-y-6 lg:space-y-8">
      <PageHeader
        title="Fleet Map"
        description={
          <span className="inline-flex items-center gap-1.5">
            <span
              className="size-2 animate-pulse rounded-full bg-[var(--vehicle-active)]"
              aria-hidden="true"
            />
            Live tracking · {activeCount} vehicles active
          </span>
        }
        aside={<Badge variant="blue">{VEHICLES.length} vehicles registered</Badge>}
      />

      {/* Full-width map */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="relative" style={{ aspectRatio: "16 / 9" }}>
          <svg viewBox="0 0 640 360" className="w-full h-full" aria-label="Fleet map" role="img">
            <title>Live fleet map with vehicle positions</title>
            <defs>
              <pattern id="map-grid-lg" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="var(--map-grid)" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="640" height="360" fill="var(--bg-base)" />
            <rect width="640" height="360" fill="url(#map-grid-lg)" />

            {/* Route lines */}
            <path d="M 80 200 Q 200 140 320 160 Q 440 180 560 120" fill="none" stroke="var(--map-route-active)" strokeWidth="2" strokeDasharray="6 4" className="route-animated" />
            <path d="M 100 280 Q 240 260 380 280 Q 500 300 600 240" fill="none" stroke="var(--map-route-active)" strokeWidth="2" strokeDasharray="6 4" className="route-animated" />
            <path d="M 80 200 Q 60 160 50 100" fill="none" stroke="var(--map-route-delayed)" strokeWidth="2" strokeDasharray="6 4" className="route-animated" />

            {/* Depot */}
            <rect x="60" y="188" width="40" height="24" rx="4" fill="var(--bg-elevated)" stroke="var(--border-default)" />
            <text x="80" y="204" textAnchor="middle" fontSize="8" fill="var(--text-tertiary)" fontFamily="var(--font-mono)">DEPOT</text>

            {/* Hubs */}
            <rect x="300" y="148" width="44" height="24" rx="4" fill="var(--bg-elevated)" stroke="var(--border-default)" />
            <text x="322" y="164" textAnchor="middle" fontSize="8" fill="var(--text-tertiary)" fontFamily="var(--font-mono)">E14 HUB</text>
            <rect x="480" y="100" width="50" height="24" rx="4" fill="var(--bg-elevated)" stroke="var(--border-default)" />
            <text x="505" y="116" textAnchor="middle" fontSize="8" fill="var(--text-tertiary)" fontFamily="var(--font-mono)">SE1 HUB</text>

            {/* Vehicles */}
            {VEHICLES.map((v, i) => {
              const positions = [
                { x: 220, y: 155 }, { x: 380, y: 170 }, { x: 150, y: 240 },
                { x: 50, y: 105 }, { x: 500, y: 260 }, { x: 540, y: 150 },
              ];
              const pos = positions[i] ?? { x: 320, y: 180 };
              const isActive = v.status === "active";
              const isDelayed = v.status === "idle";
              const color = isActive ? "var(--accent)" : isDelayed ? "var(--alert-warning)" : "var(--text-tertiary)";
              const driver = DRIVERS.find((d) => d.id === v.driverId);
              return (
                <g key={v.id}>
                  {isActive && <circle cx={pos.x} cy={pos.y} r="12" fill={`${color}`} opacity="0.2" className="ping-ring" />}
                  <circle cx={pos.x} cy={pos.y} r="6" fill={color} className={isActive ? "vehicle-active-pulse" : ""} />
                  <text x={pos.x} y={pos.y + 16} textAnchor="middle" fontSize="7" fill={color} fontFamily="var(--font-mono)">
                    {v.identifier.split("-")[1]}
                  </text>
                  {driver && (
                    <text x={pos.x} y={pos.y - 12} textAnchor="middle" fontSize="6" fill="var(--text-tertiary)" fontFamily="var(--font-mono)">
                      {driver.initials}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Status overlay */}
            <rect x="4" y="4" width="120" height="52" rx="6" fill="var(--bg-surface)" stroke="var(--border-default)" />
            <text x="14" y="20" fontSize="8" fill="var(--text-tertiary)" fontFamily="var(--font-mono)">LIVE FLEET STATUS</text>
            <circle cx="14" cy="34" r="3" fill="var(--vehicle-active)" />
            <text x="22" y="37" fontSize="8" fill="var(--text-primary)" fontFamily="var(--font-mono)">{activeCount} Active</text>
            <circle cx="14" cy="46" r="3" fill="var(--text-tertiary)" />
            <text x="22" y="49" fontSize="8" fill="var(--text-primary)" fontFamily="var(--font-mono)">{VEHICLES.length - activeCount} Other</text>
          </svg>
        </div>
      </div>

      {/* Vehicle quick list */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {VEHICLES.map((v) => {
          const driver = DRIVERS.find((d) => d.id === v.driverId);
          return (
            <div key={v.id} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3 text-center">
              <p className="font-mono text-sm font-semibold text-[var(--text-primary)]">{v.identifier}</p>
              <p className="text-xs text-[var(--text-tertiary)] mt-0.5">{driver?.name ?? "Unassigned"}</p>
              <span className={`inline-block mt-1.5 px-2 py-0.5 rounded text-xs font-medium ${
                v.status === "active" ? "bg-[var(--status-delivered-bg)] text-[var(--status-delivered-text)]" :
                v.status === "idle" ? "bg-[var(--bg-elevated)] text-[var(--text-secondary)]" :
                v.status === "maintenance" ? "bg-[var(--status-delayed-bg)] text-[var(--status-delayed-text)]" :
                "bg-[var(--status-failed-bg)] text-[var(--status-failed-text)]"
              }`}>{v.status}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
