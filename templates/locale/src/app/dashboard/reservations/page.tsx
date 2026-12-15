/* DEMO_CONTENT
 * Reservation timeline page — wraps the ReservationGantt with a window
 * picker (7 / 14 / 30 days) and a "New reservation" action.
 */
"use client";

import { useState } from "react";
import { Plus, Calendar } from "lucide-react";
import { ReservationGantt } from "@/components/dashboard/ReservationGantt";
import { PROPERTIES, RESERVATIONS, DEMO_TODAY } from "@/lib/locale-mock-data";

const WINDOWS = [
  { label: "7 days",  days: 7 },
  { label: "14 days", days: 14 },
  { label: "30 days", days: 30 },
] as const;

export default function ReservationsPage() {
  const [windowDays, setWindowDays] = useState<number>(14);
  const confirmedCount = RESERVATIONS.filter(
    (r) => r.status === "Confirmed" || r.status === "CheckedIn",
  ).length;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      {/* Header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
            Operations
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] md:text-3xl">
            Reservations
          </h1>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">
            {confirmedCount} confirmed · {PROPERTIES.length} properties
          </p>
        </div>
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-[var(--brand-accent)] px-4 py-2.5 text-sm font-semibold text-brand-accent-foreground transition-colors hover:bg-[var(--brand-accent-hover)]"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New reservation
        </button>
      </header>

      {/* Window picker */}
      <div className="flex flex-wrap items-center gap-3 rounded-xl border border-white/8 bg-[var(--bg-surface)] p-3">
        <Calendar className="h-4 w-4 text-[var(--text-tertiary)]" aria-hidden="true" />
        <span className="text-xs font-medium text-[var(--text-secondary)]">Window</span>
        <div role="group" aria-label="Choose timeline window" className="flex gap-1">
          {WINDOWS.map((w) => (
            <button
              key={w.days}
              type="button"
              onClick={() => setWindowDays(w.days)}
              aria-pressed={windowDays === w.days}
              className={`min-h-9 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                windowDays === w.days
                  ? "bg-[var(--brand-accent)]/15 text-[var(--brand-accent-text)] border border-[var(--brand-accent)]/30"
                  : "border border-white/8 text-[var(--text-secondary)] hover:border-white/15"
              }`}
            >
              {w.label}
            </button>
          ))}
        </div>
        <span className="ml-auto text-[11px] text-[var(--text-tertiary)]">
          Starting {DEMO_TODAY}
        </span>
      </div>

      {/* Gantt */}
      <ReservationGantt
        properties={PROPERTIES}
        reservations={RESERVATIONS}
        windowStart={DEMO_TODAY}
        windowDays={windowDays}
      />
    </div>
  );
}
