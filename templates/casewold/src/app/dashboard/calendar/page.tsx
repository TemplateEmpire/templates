/* DEMO_CONTENT
 * Casewold — Calendar page.
 * Click any event to view / edit. "New event" creates one. Clicking an empty
 * day opens the create panel pre-filled with that date.
 */
"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight, MapPin, Clock, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EventPanel } from "@/components/dashboard/EventPanel";
import { CALENDAR_EVENTS, MATTERS } from "@/lib/dashboard-data";
import type { CalendarEvent } from "@/lib/dashboard-data";

const EVENT_COLORS: Record<CalendarEvent["type"], string> = {
  Hearing: "[border-color:color-mix(in_srgb,var(--severity-error)_30%,transparent)] [background:color-mix(in_srgb,var(--severity-error)_10%,transparent)] text-[var(--severity-error)]",
  Deadline: "[border-color:color-mix(in_srgb,var(--severity-warning)_30%,transparent)] [background:color-mix(in_srgb,var(--severity-warning)_10%,transparent)] text-[var(--severity-warning)]",
  "Court Date": "[border-color:color-mix(in_srgb,var(--brand-accent)_30%,transparent)] [background:color-mix(in_srgb,var(--brand-accent)_10%,transparent)] text-[var(--brand-accent)]",
  Meeting: "[border-color:color-mix(in_srgb,var(--severity-info)_30%,transparent)] [background:color-mix(in_srgb,var(--severity-info)_10%,transparent)] text-[var(--severity-info)]",
  Filing: "[border-color:color-mix(in_srgb,var(--severity-success)_30%,transparent)] [background:color-mix(in_srgb,var(--severity-success)_10%,transparent)] text-[var(--severity-success)]",
};

function buildMayGrid(): (number | null)[][] {
  const weeks: (number | null)[][] = [];
  let week: (number | null)[] = Array(5).fill(null);
  for (let day = 1; day <= 31; day++) {
    const dow = (day === 1 ? 4 : (4 + day - 1) % 7);
    if (dow < 5) week[dow] = day;
    if (dow === 4 || day === 31) {
      weeks.push([...week]);
      week = Array(5).fill(null);
    }
  }
  return weeks;
}

const MAY_GRID = buildMayGrid();
const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export default function CalendarPage() {
  const [events, setEvents] = useState<CalendarEvent[]>(CALENDAR_EVENTS);
  const [view, setView] = useState<"month" | "week" | "day">("month");
  const [panelOpen, setPanelOpen] = useState(false);
  const [selected, setSelected] = useState<CalendarEvent | null>(null);
  const [defaultDate, setDefaultDate] = useState<string | undefined>(undefined);

  function getEventsForDay(day: number | null): CalendarEvent[] {
    if (!day) return [];
    const dateStr = `2026-05-${String(day).padStart(2, "0")}`;
    return events.filter((e) => e.date === dateStr);
  }

  function openCreate(presetDate?: string) {
    setSelected(null);
    setDefaultDate(presetDate);
    setPanelOpen(true);
  }
  function openEdit(e: CalendarEvent) {
    setSelected(e);
    setDefaultDate(undefined);
    setPanelOpen(true);
  }
  function handleSave(updated: CalendarEvent) {
    setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));
  }
  function handleCreate(created: CalendarEvent) {
    setEvents((prev) => [...prev, created].sort((a, b) => a.date.localeCompare(b.date)));
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Practice</p>
            <h1 className="text-2xl font-semibold tracking-tight">Calendar</h1>
            <p className="text-sm text-muted-foreground">Deadlines, hearings, and court dates.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            {/* Month/Week/Day toggle — desktop only (grids don't render on mobile) */}
            <div className="hidden sm:flex rounded-lg border border-(--border-subtle) bg-(--bg-elevated) p-0.5">
              {(["month", "week", "day"] as const).map((v) => (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`min-h-8 rounded-md px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                    view === v ? "text-(--text-primary)" : "text-muted-foreground hover:text-(--text-primary)"
                  }`}
                  style={view === v ? { background: "color-mix(in oklch, var(--brand-accent) 15%, transparent)" } : {}}
                  aria-pressed={view === v}
                >
                  {v}
                </button>
              ))}
            </div>
            <Button size="sm" onClick={() => openCreate()}>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              New event
            </Button>
          </div>
        </header>

        {/* Month navigation — desktop only (mobile uses the agenda list) */}
        <div className="hidden sm:flex items-center gap-4">
          <button className="flex h-11 w-11 items-center justify-center rounded-lg border border-(--border-subtle) hover:border-(--brand-accent)/30 transition-colors" aria-label="Previous month">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h2 className="text-base font-semibold text-(--text-primary)">May 2026</h2>
          <button className="flex h-11 w-11 items-center justify-center rounded-lg border border-(--border-subtle) hover:border-(--brand-accent)/30 transition-colors" aria-label="Next month">
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>

        {/* Month view — desktop only */}
        {view === "month" && (
          <div className="hidden sm:block rounded-xl border border-(--border-subtle) bg-(--bg-elevated) overflow-x-auto">
            <div className="min-w-[640px] grid grid-cols-5 divide-x divide-(--border-subtle) border-b border-(--border-subtle)">
              {WEEKDAYS.map((d) => (
                <div key={d} className="px-3 py-2 text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                  {d}
                </div>
              ))}
            </div>

            {MAY_GRID.map((week, wi) => (
              <div key={wi} className="min-w-[640px] grid grid-cols-5 divide-x divide-(--border-subtle) border-b border-(--border-subtle) last:border-b-0 min-h-[90px]">
                {week.map((day, di) => {
                  const dayEvents = getEventsForDay(day);
                  const isToday = day === 3;
                  const dateStr = day ? `2026-05-${String(day).padStart(2, "0")}` : "";
                  return (
                    <div
                      key={di}
                      className={`p-2 relative ${!day ? "bg-tint/2" : "hover:bg-tint/3"} transition-colors`}
                    >
                      {day && dayEvents.length === 0 && (
                        <button
                          type="button"
                          onClick={() => openCreate(dateStr)}
                          aria-label={`Add an event on ${day} May`}
                          className="absolute inset-0 cursor-pointer focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-(--brand-accent)"
                        />
                      )}
                      {day && (
                        <>
                          <div
                            className={`mb-1.5 flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                              isToday ? "font-bold text-white" : "text-(--text-secondary)"
                            }`}
                            style={isToday ? { background: "var(--brand-accent)" } : {}}
                          >
                            {day}
                          </div>
                          <div className="flex flex-col gap-0.5">
                            {dayEvents.map((e) => (
                              <button
                                type="button"
                                key={e.id}
                                onClick={() => openEdit(e)}
                                className={`w-full text-left rounded px-1.5 py-0.5 text-[10px] font-medium border leading-tight truncate transition-opacity hover:opacity-80 ${EVENT_COLORS[e.type]}`}
                                title={e.title}
                              >
                                {e.time ? `${e.time} ` : ""}{e.title}
                              </button>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        )}

        {/* Week view — desktop only */}
        {view === "week" && (
          <div className="hidden sm:block rounded-xl border border-(--border-subtle) bg-(--bg-elevated) overflow-hidden">
            <div className="grid grid-cols-5 divide-x divide-(--border-subtle) border-b border-(--border-subtle)">
              {WEEKDAYS.map((d) => (
                <div key={d} className="px-3 py-2 text-center text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-5 divide-x divide-(--border-subtle) min-h-[240px]">
              {WEEKDAYS.map((d) => {
                const dayEvents = events.filter((e) => {
                  const date = new Date(e.date);
                  const dow = date.getDay();
                  const weekdayIndex = dow === 0 ? -1 : dow - 1;
                  return date.getMonth() === 4 && date.getDate() >= 4 && date.getDate() <= 8 && weekdayIndex === WEEKDAYS.indexOf(d);
                });
                return (
                  <div key={d} className="p-2 space-y-1">
                    {dayEvents.map((e) => (
                      <button
                        type="button"
                        key={e.id}
                        onClick={() => openEdit(e)}
                        className={`w-full text-left rounded px-1.5 py-1 text-[10px] font-medium border leading-tight transition-opacity hover:opacity-80 ${EVENT_COLORS[e.type]}`}
                      >
                        {e.time && <span className="block">{e.time}</span>}
                        <span className="truncate">{e.title}</span>
                      </button>
                    ))}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Day view — desktop only */}
        {view === "day" && (
          <div className="hidden sm:block rounded-xl border border-(--border-subtle) bg-(--bg-elevated) overflow-hidden">
            <div className="px-4 py-3 border-b border-(--border-subtle)">
              <p className="text-sm font-semibold text-(--text-primary)">Monday, 4 May 2026</p>
            </div>
            <div className="divide-y divide-(--border-subtle)">
              {["09:00", "10:00", "11:00", "12:00", "13:00", "14:00", "15:00", "16:00", "17:00"].map((hour) => {
                const hourEvents = events.filter((e) => e.date === "2026-05-04" && e.time?.startsWith(hour.slice(0, 2)));
                return (
                  <div key={hour} className="flex min-h-[52px] gap-4 px-4 py-2">
                    <span className="w-12 shrink-0 text-xs text-muted-foreground">{hour}</span>
                    <div className="flex-1 space-y-1">
                      {hourEvents.map((e) => (
                        <button
                          type="button"
                          key={e.id}
                          onClick={() => openEdit(e)}
                          className={`w-full text-left rounded px-2 py-1 text-xs font-medium border transition-opacity hover:opacity-80 ${EVENT_COLORS[e.type]}`}
                        >
                          {e.title}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Agenda list — primary view on mobile, supplementary list on desktop */}
        <section aria-labelledby="upcoming-events-heading">
          <h2 id="upcoming-events-heading" className="mb-3 text-sm font-semibold">
            <span className="sm:hidden">Upcoming Events</span>
            <span className="hidden sm:inline">All Events</span>
          </h2>
          <div className="flex flex-col gap-3">
            {events.map((e) => (
              <button
                type="button"
                key={e.id}
                onClick={() => openEdit(e)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-all hover:scale-[1.005] sm:gap-4 sm:p-4 ${EVENT_COLORS[e.type]}`}
              >
                <div className="shrink-0">
                  <div className="text-xs font-bold uppercase tracking-wider">{e.type}</div>
                  <div className="text-[10px]">{e.date}</div>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="truncate text-sm font-semibold">{e.title}</p>
                  <p className="truncate text-xs">{e.matterRef}</p>
                  {(e.time || e.location) && (
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] opacity-60">
                      {e.time && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" aria-hidden="true" />
                          {e.time}
                        </span>
                      )}
                      {e.location && (
                        <span className="flex items-center gap-1 min-w-0">
                          <MapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
                          <span className="truncate">{e.location}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      <EventPanel
        key={panelOpen ? (selected?.id ?? `create-${defaultDate ?? ""}`) : "closed"}
        event={selected}
        matters={MATTERS}
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        onSave={handleSave}
        onCreate={handleCreate}
        defaultDate={defaultDate}
      />
    </>
  );
}
