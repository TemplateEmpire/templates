import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { VEHICLES } from "@/lib/mock-data";
import { Truck, Fuel, Gauge, Clock, CheckCircle2 } from "lucide-react";
import { formatRelativeDate } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Vehicle Check: Driver Portal",
  description: "View your assigned vehicle status, fuel level, and recent checks.",
};

export default function VehicleCheckPage() {
  /* Mateo Silva's vehicle */
  const vehicle = VEHICLES.find((v) => v.id === "v1")!;

  const checks = [
    { item: "Tyres: tread and pressure", done: true },
    { item: "Lights: headlights, indicators, brake", done: true },
    { item: "Brakes: pedal feel, handbrake", done: true },
    { item: "Mirrors: clean, adjusted", done: true },
    { item: "Windscreen: no cracks, wipers OK", done: true },
    { item: "Fluid levels: oil, coolant, washer", done: true },
    { item: "Horn: functional", done: false },
    { item: "Load security: straps, nets, chocks", done: false },
    { item: "Fire extinguisher: in date, accessible", done: false },
    { item: "First aid kit: present and stocked", done: false },
  ];

  const completedCount = checks.filter((c) => c.done).length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-3xl)" }}>Vehicle Check</h1>
        <p className="text-sm text-[var(--text-tertiary)] mt-0.5">Pre-trip inspection for {vehicle.identifier}</p>
      </div>

      {/* Vehicle overview card */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="size-14 rounded-xl bg-[var(--accent-subtle)] flex items-center justify-center">
            <Truck className="size-7 text-[var(--accent-text)]" aria-hidden="true" />
          </div>
          <div>
            <p className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-xl)" }}>{vehicle.identifier}</p>
            <p className="text-sm text-[var(--text-tertiary)] capitalize">{vehicle.type}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-[var(--text-tertiary)] flex items-center gap-1 mb-1"><Fuel className="size-3" aria-hidden="true" /> Fuel</p>
            <Progress value={vehicle.fuelPercent} variant={vehicle.fuelPercent < 30 ? "warning" : "default"} />
            <p className="text-xs font-mono text-[var(--text-secondary)] mt-1">{vehicle.fuelPercent}%</p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-tertiary)] flex items-center gap-1 mb-1"><Gauge className="size-3" aria-hidden="true" /> Odometer</p>
            <p className="font-semibold text-[var(--text-primary)]">{(vehicle.odometer / 1000).toFixed(0)}k km</p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-tertiary)] flex items-center gap-1 mb-1"><Clock className="size-3" aria-hidden="true" /> Last Update</p>
            <p className="text-sm text-[var(--text-primary)]">{formatRelativeDate(vehicle.lastUpdate)}</p>
          </div>
          <div>
            <p className="text-xs text-[var(--text-tertiary)] mb-1">Status</p>
            <Badge variant={vehicle.status === "active" ? "blue" : "default"}>{vehicle.status}</Badge>
          </div>
        </div>
      </div>

      {/* Pre-trip checklist */}
      <div className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-base)" }}>Pre-Trip Checklist</h2>
          <span className="text-xs text-[var(--text-tertiary)] font-mono">{completedCount}/{checks.length} complete</span>
        </div>
        <Progress value={(completedCount / checks.length) * 100} variant="blue" className="mb-4" />
        <ul className="space-y-3">
          {checks.map((check) => (
            <li key={check.item} className="flex items-center gap-3">
              <span className={`size-5 rounded-md flex items-center justify-center border ${
                check.done
                  ? "bg-[var(--status-delivered-bg)] border-[var(--status-delivered-text)]"
                  : "bg-[var(--bg-base)] border-[var(--border-default)]"
              }`}>
                {check.done && <CheckCircle2 className="size-3.5 text-[var(--status-delivered-text)]" aria-hidden="true" />}
              </span>
              <span className={`text-sm ${check.done ? "text-[var(--text-tertiary)] line-through" : "text-[var(--text-primary)]"}`}>
                {check.item}
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
