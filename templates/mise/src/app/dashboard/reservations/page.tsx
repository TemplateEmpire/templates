/* DEMO_CONTENT
 * Reservations dashboard — interactive floor plan with the upcoming
 * reservations sidebar. Replace with your real booking data sources.
 */
import type { Metadata } from "next";
import { InteractiveFloorPlan } from "@/components/dashboard/InteractiveFloorPlan";
import { RESERVATIONS } from "@/lib/dashboard-data";

export const metadata: Metadata = {
  title: "Reservations"
};

const SOURCE_HUE: Record<string, "info" | "warning" | "success"> = {
  Direct: "success",
  Google: "info",
  OpenTable: "warning",
};

export default function ReservationsPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)"><span aria-hidden="true" className="inline-block h-px w-6 bg-(--brand-accent)" />
          Service · Reservations
        </p>
        <h1 className="font-display tracking-tight" style={{ fontSize: "clamp(1.85rem, 1.5vw + 1rem, 2.4rem)", fontWeight: 400, lineHeight: "1.1" }}>Floor plan</h1>
        <p className="max-w-2xl mt-1 font-display italic text-(--text-secondary) leading-relaxed" style={{ fontSize: "1rem" }}>
          Tonight at a glance: drag a walk-in from the queue onto any open table, click a table
          for state actions, and watch the floor turn.
        </p>
      </header>

      <div className="grid gap-6 lg:grid-cols-[3fr_2fr]">
        <InteractiveFloorPlan />

        {/* Upcoming reservations sidebar */}
        <aside className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6">
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-base font-semibold text-(--text-primary)">Upcoming tonight</h2>
            <span className="text-xs text-(--text-tertiary)">{RESERVATIONS.length} bookings</span>
          </div>
          <ul className="divide-y divide-white/6">
            {RESERVATIONS.map((r) => {
              const sev = SOURCE_HUE[r.source];
              return (
                <li key={r.id} className="py-3">
                  <div className="mb-1 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-(--text-primary)">{r.guest}</p>
                      <p className="text-xs text-(--text-tertiary)">
                        Party of {r.party} · {r.tableId ?? "Walk-in"}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <p className="text-sm font-semibold text-(--text-primary)">{r.time}</p>
                      <span
                        className="inline-block rounded-full border px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                        style={{
                          color: `var(--severity-${sev})`,
                          background: `color-mix(in srgb, var(--severity-${sev}) 10%, transparent)`,
                          borderColor: `color-mix(in srgb, var(--severity-${sev}) 25%, transparent)`,
                        }}
                      >
                        {r.source}
                      </span>
                    </div>
                  </div>
                  {r.notes && <p className="text-[11px] text-(--text-tertiary)">{r.notes}</p>}
                </li>
              );
            })}
          </ul>
        </aside>
      </div>
    </div>
  );
}
