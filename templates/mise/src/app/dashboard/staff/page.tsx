/* DEMO_CONTENT
 * Staff dashboard — weekly shift calendar with role-colour bands and
 * a labour-cost ratio readout.
 */
import type { Metadata } from "next";
import { ShiftCalendar } from "@/components/dashboard/ShiftCalendar";
import { STAFF_ROSTER, ROLE_HUE } from "@/lib/dashboard-data";

export const metadata: Metadata = {
  title: "Staff"
};

export default function StaffPage() {
  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <header className="flex flex-col gap-1">
        <p className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)"><span aria-hidden="true" className="inline-block h-px w-6 bg-(--brand-accent)" />
          Operations · Staff
        </p>
        <h1 className="font-display tracking-tight" style={{ fontSize: "clamp(1.85rem, 1.5vw + 1rem, 2.4rem)", fontWeight: 400, lineHeight: "1.1" }}>Schedule</h1>
        <p className="max-w-2xl mt-1 font-display italic text-(--text-secondary) leading-relaxed" style={{ fontSize: "1rem" }}>
          Publish the weekly rota with role-colour bands. Watch the labour-cost ratio before you
          press send.
        </p>
      </header>

      <ShiftCalendar />

      {/* Roster summary */}
      <section className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6">
        <h2 className="mb-4 text-base font-semibold text-(--text-primary)">Roster</h2>
        <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {STAFF_ROSTER.map((s) => {
            const sev = ROLE_HUE[s.role];
            return (
              <li
                key={s.name}
                className="flex items-center justify-between rounded-xl border border-white/8 bg-(--bg-elevated) px-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-(--text-primary)">{s.name}</p>
                  <span
                    className="inline-block rounded-full px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider"
                    style={{
                      color: `var(--severity-${sev})`,
                      background: `color-mix(in srgb, var(--severity-${sev}) 10%, transparent)`,
                    }}
                  >
                    {s.role}
                  </span>
                </div>
                <p className="shrink-0 text-xs font-mono font-semibold text-(--text-secondary)">{s.rate}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
