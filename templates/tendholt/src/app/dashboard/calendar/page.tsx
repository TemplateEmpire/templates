/* DEMO_CONTENT
 * Calendar page for Tendholt — Service Business CRM.
 * Replace MOCK_BOOKINGS with live calendar data from your API.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, CheckCircle2, AlertCircle, XCircle } from "lucide-react";
import { MOCK_BOOKINGS } from "@/lib/tendholt-mock-data";

const DAYS = ["14 Thu", "15 Fri", "16 Sat", "17 Sun", "18 Mon", "19 Tue", "20 Wed"];
const TODAY_KEY = "2026-05-14";

const DATE_MAP: Record<string, string> = {
  "14 Thu": "2026-05-14",
  "15 Fri": "2026-05-15",
  "16 Sat": "2026-05-16",
  "17 Sun": "2026-05-17",
  "18 Mon": "2026-05-18",
  "19 Tue": "2026-05-19",
  "20 Wed": "2026-05-20",
};

const STATUS_CONFIG = {
  confirmed: { icon: CheckCircle2, color: "text-[var(--severity-success)]", bg: "bg-[var(--severity-success)]/10 border-[var(--severity-success)]/20", label: "Confirmed" },
  unconfirmed: { icon: AlertCircle, color: "text-[var(--severity-warning)]", bg: "bg-[var(--severity-warning)]/10 border-[var(--severity-warning)]/20", label: "Pending" },
  completed: { icon: CheckCircle2, color: "text-(--text-tertiary)", bg: "bg-tint/5 border-tint/8", label: "Completed" },
  cancelled: { icon: XCircle, color: "text-[var(--severity-error)]", bg: "bg-[var(--severity-error)]/10 border-[var(--severity-error)]/20", label: "Cancelled" },
  "no-show": { icon: XCircle, color: "text-[var(--severity-error)]", bg: "bg-[var(--severity-error)]/10 border-[var(--severity-error)]/20", label: "No-show" },
} as const;

export default function CalendarPage() {
  const [selectedDay, setSelectedDay] = useState("14 Thu");
  const [view, setView] = useState<"day" | "week">("day");

  const selectedDate = DATE_MAP[selectedDay];
  const dayBookings = MOCK_BOOKINGS
    .filter((b) => b.date === selectedDate)
    .sort((a, b) => a.time.localeCompare(b.time));

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      {/* Page header */}
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="mb-1 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">Schedule</p>
          <h1 className="text-2xl font-semibold tracking-tight">Calendar</h1>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex rounded-xl border border-tint/10 bg-(--bg-elevated) p-0.5">
            {(["day", "week"] as const).map((v) => (
              <button
                key={v}
                onClick={() => setView(v)}
                className={`rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-colors ${view === v ? "bg-(--brand-accent) text-(--on-accent)" : "text-(--text-secondary) hover:text-(--text-primary)"}`}
              >
                {v}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Week strip */}
      <nav aria-label="Week navigation" className="flex items-center gap-2">
        <button aria-label="Previous week" className="flex h-8 w-8 items-center justify-center rounded-lg border border-tint/10 text-(--text-secondary) hover:border-tint/20">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="flex flex-1 gap-1 overflow-x-auto">
          {DAYS.map((day) => {
            const date = DATE_MAP[day];
            const count = MOCK_BOOKINGS.filter((b) => b.date === date).length;
            const isToday = date === TODAY_KEY;
            const isSelected = day === selectedDay;
            return (
              <button
                key={day}
                onClick={() => setSelectedDay(day)}
                aria-label={`${day.split(" ").join("")}${count ? `, ${count} booking${count > 1 ? "s" : ""}` : ""}`}
                className={`flex min-w-[60px] flex-1 flex-col items-center rounded-xl border px-2 py-2 text-xs transition-colors ${
                  isSelected
                    ? "border-(--brand-accent)/40 bg-(--brand-accent)/10 text-(--brand-accent-text)"
                    : "border-tint/8 bg-(--bg-elevated) text-(--text-secondary) hover:border-tint/15"
                }`}
              >
                <span className={`font-medium ${isToday && !isSelected ? "text-(--brand-accent-text)" : ""}`}>
                  {day.split(" ")[0]}
                </span>
                <span className="text-[10px]">{day.split(" ")[1]}</span>
                {count > 0 && (
                  <span className={`mt-1 h-1.5 w-1.5 rounded-full ${isSelected ? "bg-(--brand-accent)" : "bg-(--text-tertiary)"}`} />
                )}
              </button>
            );
          })}
        </div>
        <button aria-label="Next week" className="flex h-8 w-8 items-center justify-center rounded-lg border border-tint/10 text-(--text-secondary) hover:border-tint/20">
          <ChevronRight className="h-4 w-4" />
        </button>
      </nav>

      {/* Day appointments */}
      <section aria-labelledby="day-appointments">
        <h2 id="day-appointments" className="sr-only">Appointments for {selectedDay}</h2>
        {dayBookings.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-tint/8 bg-(--bg-elevated) py-16 text-center">
            <p className="mb-1 text-base font-medium text-(--text-primary)">No bookings</p>
            <p className="text-sm text-(--text-tertiary)">Nothing scheduled for this day.</p>
          </div>
        ) : (
          <ul className="space-y-3">
            {dayBookings.map((booking) => {
              const cfg = STATUS_CONFIG[booking.status as keyof typeof STATUS_CONFIG];
              const Icon = cfg.icon;
              return (
                <li
                  key={booking.id}
                  className={`flex items-center gap-4 rounded-xl border p-4 ${cfg.bg}`}
                >
                  <div className="flex w-14 shrink-0 flex-col text-center">
                    <span className="text-sm font-semibold text-(--text-primary)">{booking.time}</span>
                    <span className="text-xs text-(--text-tertiary)">{booking.duration}m</span>
                  </div>
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--brand-accent)/15 text-xs font-semibold text-(--brand-accent-text)">
                    {booking.clientInitials}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-(--text-primary)">{booking.clientName}</p>
                    <p className="text-xs text-(--text-secondary)">{booking.service}</p>
                  </div>
                  <div className="hidden items-center gap-1.5 sm:flex">
                    <Icon aria-hidden="true" className={`h-3.5 w-3.5 ${cfg.color}`} />
                    <span className={`text-xs font-medium ${cfg.color}`}>{cfg.label}</span>
                  </div>
                  <div className="shrink-0 text-sm font-semibold text-(--text-primary)">
                    £{booking.amount}
                    {booking.depositPaid && <span className="ml-1 text-xs font-normal text-(--text-tertiary)">(dep.)</span>}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
