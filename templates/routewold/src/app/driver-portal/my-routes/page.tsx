import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ROUTES, VEHICLES } from "@/lib/mock-data";
import { Navigation2, Clock, CheckCircle2, Circle } from "lucide-react";
import { formatDistance } from "@/lib/utils";

export const metadata: Metadata = {
  title: "My Routes: Driver Portal",
  description: "View your assigned routes, stops, and progress.",
};

export default function MyRoutesPage() {
  /* Show routes for driver d1 (Mateo Silva) as the "logged in" driver */
  const myRoutes = ROUTES.filter((r) => r.driverId === "d1");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-bold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-3xl)" }}>My Routes</h1>
        <p className="text-sm text-[var(--text-tertiary)] mt-0.5">Logged in as Mateo Silva</p>
      </div>

      {myRoutes.length === 0 && (
        <div className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-12 text-center">
          <Navigation2 className="size-10 text-[var(--text-tertiary)] mx-auto mb-3" aria-hidden="true" />
          <p className="text-sm text-[var(--text-secondary)]">No routes assigned today.</p>
        </div>
      )}

      {myRoutes.map((route) => {
        const vehicle = VEHICLES.find((v) => v.id === route.vehicleId);
        const completedStops = route.stops.filter((s) => s.status === "completed").length;
        return (
          <div key={route.id} className="rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-[var(--text-primary)]" style={{ fontSize: "var(--fs-xl)" }}>{route.name}</h2>
                <div className="flex flex-wrap gap-3 text-xs text-[var(--text-secondary)] mt-1">
                  <span className="flex items-center gap-1"><Clock className="size-3" aria-hidden="true" />{route.estimatedDurationMin} min</span>
                  <span className="flex items-center gap-1"><Navigation2 className="size-3" aria-hidden="true" />{formatDistance(route.totalDistanceKm)}</span>
                  <span className="font-mono">{vehicle?.identifier ?? "-"}</span>
                </div>
              </div>
              <Badge variant={route.status === "active" ? "blue" : "success"}>{route.status}</Badge>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-[var(--text-secondary)]">{completedStops} of {route.stops.length} stops</span>
                <span className="font-mono text-[var(--text-tertiary)]">{route.progressPercent}%</span>
              </div>
              <Progress value={route.progressPercent} variant="blue" />
            </div>

            <ol className="space-y-3">
              {route.stops.map((stop) => (
                <li key={stop.order} className="flex items-start gap-3">
                  {stop.status === "completed" ? (
                    <CheckCircle2 className="size-5 text-[var(--status-delivered-text)] flex-shrink-0 mt-0.5" aria-hidden="true" />
                  ) : (
                    <Circle className="size-5 text-[var(--text-tertiary)] flex-shrink-0 mt-0.5" aria-hidden="true" />
                  )}
                  <div className="flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-sm font-medium ${stop.status === "completed" ? "text-[var(--text-tertiary)] line-through" : "text-[var(--text-primary)]"}`}>
                        {stop.order}. {stop.address}
                      </p>
                      <span className="font-mono text-xs text-[var(--text-tertiary)] flex-shrink-0">{stop.eta}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        );
      })}
    </div>
  );
}
