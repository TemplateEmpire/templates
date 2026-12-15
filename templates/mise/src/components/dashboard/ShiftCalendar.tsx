"use client";

import { ArrowLeftRight } from "lucide-react";
import { SHIFTS, STAFF_ROSTER, ROLE_HUE, DAYS_OF_WEEK, type Shift, type Role } from "@/lib/dashboard-data";

const ROLE_LABEL: Record<Role, string> = {
  FOH: "Front of house",
  BOH: "Back of house",
  Mgmt: "Management",
};

/**
 * ShiftCalendar — 7-day shift grid with role-colour bands.
 *
 * Shifts are listed by day column; each card carries a role tag, the
 * staff name, the start/end window, and a swap-request badge when the
 * shift has been flagged for swap. Footer surfaces the labour-cost
 * projection for the week.
 */
export function ShiftCalendar() {
  const shiftsByDay: Shift[][] = DAYS_OF_WEEK.map((_, idx) =>
    SHIFTS.filter((s) => s.day === idx),
  );

  return (
    <div className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold text-(--text-primary)">Weekly shift schedule</h2>
          <p className="mt-0.5 text-xs text-(--text-tertiary)">
            {SHIFTS.length} shifts published · {STAFF_ROSTER.length} staff on roster
          </p>
        </div>

        {/* Role legend */}
        <div className="flex flex-wrap items-center gap-3">
          {(Object.keys(ROLE_HUE) as Role[]).map((r) => (
            <div key={r} className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: `var(--severity-${ROLE_HUE[r]})` }}
                aria-hidden="true"
              />
              <span className="text-[10px] uppercase tracking-wider text-(--text-tertiary)">
                {r} · {ROLE_LABEL[r]}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="overflow-x-auto">
        <div className="grid min-w-[840px] grid-cols-7 gap-2">
          {DAYS_OF_WEEK.map((day, idx) => {
            const dayShifts = shiftsByDay[idx] ?? [];
            return (
              <div key={day} className="flex flex-col gap-2">
                <div className="rounded-lg border border-white/8 bg-(--bg-deep) px-3 py-2 text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">
                    {day}
                  </p>
                  <p className="text-[10px] text-(--text-tertiary)">{dayShifts.length} shifts</p>
                </div>
                <div className="flex flex-col gap-1.5">
                  {dayShifts.length === 0 ? (
                    <p className="rounded-lg border border-dashed border-white/8 p-3 text-center text-[10px] text-(--text-tertiary)">
                      Closed
                    </p>
                  ) : (
                    dayShifts.map((s) => <ShiftCard key={s.id} shift={s} />)
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Labour-cost indicator — fictional projection bar */}
      <div className="mt-6 rounded-xl border border-white/8 bg-(--bg-deep) p-4">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-semibold text-(--text-primary)">Labour-cost ratio · this week</span>
          <span className="text-xs font-semibold text-(--brand-accent-text)">28% of forecast revenue</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-[28%] bg-(--brand-accent)" />
        </div>
        <p className="mt-2 text-[11px] text-(--text-tertiary)">
          Target 28–32% · alert at 35% · reroll the rota in shift planner if you cross the threshold.
        </p>
      </div>
    </div>
  );
}

function ShiftCard({ shift }: { shift: Shift }) {
  const sev = ROLE_HUE[shift.role];
  return (
    <div
      className="relative rounded-lg border bg-(--bg-elevated) px-2 py-2"
      style={{
        borderColor: `color-mix(in srgb, var(--severity-${sev}) 30%, transparent)`,
        borderLeftWidth: "3px",
      }}
    >
      <div className="flex items-center justify-between">
        <p className="truncate text-[11px] font-medium text-(--text-primary)">{shift.staffName}</p>
        {shift.swapRequested && (
          <span
            className="ml-1 inline-flex shrink-0 items-center rounded-full px-1.5 py-0.5 text-[9px] font-semibold"
            style={{
              color: "var(--severity-warning)",
              background: "color-mix(in srgb, var(--severity-warning) 12%, transparent)",
            }}
            title="Swap requested"
          >
            <ArrowLeftRight className="h-2.5 w-2.5" aria-hidden="true" />
            <span className="ml-0.5">swap</span>
          </span>
        )}
      </div>
      <p className="mt-0.5 text-[10px] text-(--text-tertiary)">
        {shift.start} – {shift.end}
      </p>
      <span
        className="mt-1 inline-block rounded px-1 py-0.5 text-[9px] font-semibold uppercase tracking-wider"
        style={{
          color: `var(--severity-${sev})`,
          background: `color-mix(in srgb, var(--severity-${sev}) 8%, transparent)`,
        }}
      >
        {shift.role}
      </span>
    </div>
  );
}
