import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { FUEL_LOGS, VEHICLES, DRIVERS } from "@/lib/mock-data";
import { formatDate } from "@/lib/utils";
import { Fuel, TrendingDown, DollarSign, Gauge } from "lucide-react";

export const metadata: Metadata = {
  title: "Fuel Tracking",
  description: "Monitor fuel consumption, costs, and efficiency across your fleet.",
};

export default function FuelPage() {
  const totalLitres = FUEL_LOGS.reduce((acc, f) => acc + f.litres, 0);
  const totalCost = FUEL_LOGS.reduce((acc, f) => acc + f.costGBP, 0);
  const avgEfficiency = FUEL_LOGS.reduce((acc, f) => acc + f.efficiency, 0) / FUEL_LOGS.length;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-2xl)" }}>Fuel Tracking</h1>
          <p className="text-sm text-[var(--text-tertiary)] mt-0.5">{FUEL_LOGS.length} fill-up records</p>
        </div>
        <Badge variant="blue">{FUEL_LOGS.length} Logs</Badge>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: "Total Litres", value: `${totalLitres}L`, icon: Fuel },
          { label: "Total Cost", value: `£${totalCost.toFixed(0)}`, icon: DollarSign },
          { label: "Avg Efficiency", value: `${avgEfficiency.toFixed(1)} km/L`, icon: Gauge },
          { label: "Cost per Litre", value: `£${(totalCost / totalLitres).toFixed(2)}`, icon: TrendingDown },
        ].map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-4">
            <div className="flex items-center gap-2 mb-2">
              <Icon className="size-4 text-[var(--accent-text)]" aria-hidden="true" />
              <p className="text-xs text-[var(--text-tertiary)]">{label}</p>
            </div>
            <p className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-2xl)" }}>{value}</p>
          </div>
        ))}
      </div>

      {/* SVG bar chart */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
        <h2 className="font-semibold text-[var(--text-primary)] mb-4" style={{ fontSize: "var(--fs-sm)" }}>Fuel Cost by Vehicle</h2>
        <svg viewBox="0 0 500 160" className="w-full h-auto" aria-label="Fuel cost by vehicle chart" role="img">
          <title>Fuel cost per vehicle bar chart</title>
          {(() => {
            const vehicleCosts = VEHICLES.map((v) => ({
              id: v.identifier,
              cost: FUEL_LOGS.filter((f) => f.vehicleId === v.id).reduce((a, f) => a + f.costGBP, 0),
            }));
            const maxCost = Math.max(...vehicleCosts.map((c) => c.cost), 1);
            return vehicleCosts.map((vc, i) => {
              const barWidth = (vc.cost / maxCost) * 380;
              const y = i * 25 + 10;
              return (
                <g key={vc.id}>
                  <text x="0" y={y + 14} fontSize="10" fill="var(--text-tertiary)" fontFamily="var(--font-mono)">{vc.id}</text>
                  <rect x="70" y={y} width={barWidth} height="18" rx="3" fill="var(--accent)" opacity={0.7 + (i * 0.05)} />
                  <text x={75 + barWidth} y={y + 13} fontSize="9" fill="var(--text-secondary)" fontFamily="var(--font-mono)">
                    £{vc.cost.toFixed(0)}
                  </text>
                </g>
              );
            });
          })()}
        </svg>
      </div>

      {/* Fuel log table */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden">
        <div className="px-6 py-4 border-b border-[var(--border-subtle)]">
          <h2 className="font-semibold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-sm)" }}>Fuel Logs</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="dense-table w-full">
            <thead>
              <tr className="border-b border-[var(--border-subtle)]">
                {["Vehicle", "Driver", "Date", "Litres", "Cost", "Station", "km Since Last", "Efficiency"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-[var(--text-tertiary)] uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {FUEL_LOGS.map((log) => {
                const vehicle = VEHICLES.find((v) => v.id === log.vehicleId);
                const driver = DRIVERS.find((d) => d.id === log.driverId);
                return (
                  <tr key={log.id} className="hover:bg-[var(--bg-elevated)] transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-primary)]">{vehicle?.identifier ?? log.vehicleId}</td>
                    <td className="px-4 py-3 text-[var(--text-secondary)]">{driver?.name ?? "-"}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-tertiary)] whitespace-nowrap">{formatDate(log.date)}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-primary)]">{log.litres}L</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-primary)]">£{log.costGBP.toFixed(2)}</td>
                    <td className="px-4 py-3 text-xs text-[var(--text-secondary)]">{log.station}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-secondary)]">{log.kmSinceLast} km</td>
                    <td className="px-4 py-3 font-mono text-xs text-[var(--text-primary)]">{log.efficiency.toFixed(1)} km/L</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
