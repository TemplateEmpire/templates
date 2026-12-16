/* DEMO_CONTENT
 * Opening hours configuration panel for Tendholt.
 * Wire up to your real API before publishing.
 */
"use client";

import { useState } from "react";

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

type DayConfig = { open: boolean; from: string; to: string };

const DEFAULT_HOURS: Record<(typeof DAYS)[number], DayConfig> = {
  Monday:    { open: true,  from: "09:00", to: "18:00" },
  Tuesday:   { open: true,  from: "09:00", to: "18:00" },
  Wednesday: { open: true,  from: "09:00", to: "18:00" },
  Thursday:  { open: true,  from: "09:00", to: "18:00" },
  Friday:    { open: true,  from: "09:00", to: "17:00" },
  Saturday:  { open: true,  from: "10:00", to: "16:00" },
  Sunday:    { open: false, from: "10:00", to: "16:00" },
};

const TIME_SLOTS = Array.from({ length: 28 }, (_, i) => {
  const h = Math.floor(i / 2) + 7;
  const m = i % 2 === 0 ? "00" : "30";
  return `${String(h).padStart(2, "0")}:${m}`;
});

export function SettingsHours() {
  const [hours, setHours] = useState<Record<(typeof DAYS)[number], DayConfig>>(DEFAULT_HOURS);

  const toggle = (day: (typeof DAYS)[number]) =>
    setHours((prev) => ({ ...prev, [day]: { ...prev[day], open: !prev[day].open } } as Record<(typeof DAYS)[number], DayConfig>));

  const update = (day: (typeof DAYS)[number], field: "from" | "to", value: string) =>
    setHours((prev) => ({ ...prev, [day]: { ...prev[day], [field]: value } } as Record<(typeof DAYS)[number], DayConfig>));

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-base font-semibold text-(--text-primary)">Opening hours</h2>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Set which days and times clients can book online. Closed days are hidden from your booking page.
        </p>
      </div>

      <div className="divide-y divide-tint/5 rounded-2xl border border-tint/8 bg-(--bg-elevated)">
        {DAYS.map((day) => {
          const cfg = hours[day as (typeof DAYS)[number]];
          return (
            <div key={day} className="flex flex-wrap items-center gap-4 px-5 py-4">
              {/* Toggle */}
              <button
                type="button"
                role="switch"
                aria-checked={cfg.open}
                aria-label={`${day}: ${cfg.open ? "open" : "closed"}`}
                onClick={() => toggle(day)}
                className={`relative h-5 w-9 shrink-0 rounded-full transition-colors ${cfg.open ? "bg-(--brand-accent)" : "bg-tint/15"}`}
              >
                <span
                  className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${cfg.open ? "translate-x-4" : "translate-x-0.5"}`}
                />
              </button>

              <span className={`w-24 text-sm font-medium ${cfg.open ? "text-(--text-primary)" : "text-(--text-tertiary)"}`}>
                {day}
              </span>

              {cfg.open ? (
                <div className="flex items-center gap-2">
                  <select
                    aria-label={`${day} open from`}
                    value={cfg.from}
                    onChange={(e) => update(day, "from", e.target.value)}
                    className="rounded-xl border border-tint/10 bg-(--bg-surface) px-3 py-1.5 text-sm text-(--text-primary)"
                  >
                    {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <span className="text-xs text-(--text-tertiary)">to</span>
                  <select
                    aria-label={`${day} close at`}
                    value={cfg.to}
                    onChange={(e) => update(day, "to", e.target.value)}
                    className="rounded-xl border border-tint/10 bg-(--bg-surface) px-3 py-1.5 text-sm text-(--text-primary)"
                  >
                    {TIME_SLOTS.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              ) : (
                <span className="text-sm text-(--text-tertiary)">Closed</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
