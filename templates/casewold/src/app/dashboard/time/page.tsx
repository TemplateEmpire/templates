/* DEMO_CONTENT
 * Casewold — Time tracking page.
 * Click any entry to view / edit. "Add entry" creates one.
 */
"use client";

import { useState, useEffect, useRef } from "react";
import { Play, Square, Plus, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TimeEntryPanel } from "@/components/dashboard/TimeEntryPanel";
import { AnimatedCounter } from "@/components/dashboard/AnimatedCounter";
import { BrandedBarChart } from "@/components/dashboard/charts";
import { TIME_ENTRIES, MATTERS } from "@/lib/dashboard-data";
import type { TimeEntry } from "@/lib/dashboard-data";

const WEEK_HOURS = [
  { day: "Mon", hours: 7.5 },
  { day: "Tue", hours: 6.0 },
  { day: "Wed", hours: 8.5 },
  { day: "Thu", hours: 5.5 },
  { day: "Fri", hours: 0 },
  { day: "Sat", hours: 0 },
  { day: "Sun", hours: 0 },
];
const weekTotal = WEEK_HOURS.reduce((s, d) => s + d.hours, 0);
/* Today is Friday → highlight index 4 in the chart */
const TODAY_INDEX = 4;

function formatElapsed(totalSeconds: number): string {
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export default function TimePage() {
  const [entries, setEntries] = useState<TimeEntry[]>(TIME_ENTRIES);
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const [timerMatter, setTimerMatter] = useState(MATTERS[0]?.id ?? "");
  const [panelOpen, setPanelOpen] = useState(false);
  const [selected, setSelected] = useState<TimeEntry | null>(null);

  useEffect(() => {
    if (running) {
      intervalRef.current = setInterval(() => setSeconds((s) => s + 1), 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [running]);

  const elapsed = formatElapsed(seconds);
  const todayEntries = entries.slice(0, 4);
  const todayHours = todayEntries.reduce((s, t) => s + t.hours, 0);
  const unbilledEntries = entries.filter((t) => !t.billed);
  const unbilledValue = unbilledEntries.reduce((s, t) => s + t.hours * t.rate, 0);

  function openCreate() { setSelected(null); setPanelOpen(true); }
  function openEdit(t: TimeEntry) { setSelected(t); setPanelOpen(true); }
  function handleSave(updated: TimeEntry) {
    setEntries((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
  }
  function handleCreate(created: TimeEntry) {
    setEntries((prev) => [created, ...prev]);
  }

  return (
    <>
      <div className="flex flex-col gap-6">
        {/* Header */}
        <header>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">Practice</p>
          <h1 className="text-2xl font-semibold tracking-tight">Time</h1>
          <p className="text-sm text-muted-foreground">Capture every billable minute.</p>
        </header>

        {/* Top row: Timer + weekly chart */}
        <div className="grid gap-4 lg:grid-cols-3">
          <div className="lg:col-span-1 rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-6">
            <h2 className="mb-4 text-sm font-semibold">Running Timer</h2>

            <div
              className="mb-4 text-center font-mono text-4xl font-semibold tracking-widest"
              style={{ color: running ? "var(--brand-accent)" : "var(--text-primary)" }}
              aria-label={`Timer: ${elapsed}`}
            >
              {elapsed}
            </div>
            <span className="sr-only" aria-live="polite" aria-atomic="true">
              {running ? "Timer running" : "Timer stopped"}
            </span>

            <div className="mb-4">
              <label htmlFor="timer-matter" className="mb-1.5 block text-xs text-muted-foreground">
                Matter
              </label>
              <select
                id="timer-matter"
                value={timerMatter}
                onChange={(e) => setTimerMatter(e.target.value)}
                className="w-full rounded-lg border border-(--border-subtle) bg-(--bg-deep) px-3 py-2 text-sm text-(--text-primary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)"
              >
                {MATTERS.filter((m) => m.status !== "Closed").map((m) => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>

            <Button
              className="w-full"
              variant={running ? "outline" : "default"}
              onClick={() => {
                if (running) setRunning(false);
                else { setSeconds(0); setRunning(true); }
              }}
            >
              {running ? (
                <><Square className="mr-2 h-4 w-4" aria-hidden="true" />Stop timer</>
              ) : (
                <><Play className="mr-2 h-4 w-4" aria-hidden="true" />Start timer</>
              )}
            </Button>
          </div>

          {/* Weekly chart — animated Recharts bars, today highlighted */}
          <div className="lg:col-span-2 rounded-xl border border-(--border-subtle) bg-(--bg-elevated) p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-sm font-semibold">This Week</h2>
              <div className="text-right tabular-nums">
                <span className="text-xl font-semibold text-(--text-primary)">
                  <AnimatedCounter value={weekTotal} decimals={1} suffix="h" />
                </span>
                <span className="ml-1 text-xs text-muted-foreground">/ 40h target</span>
              </div>
            </div>

            <BrandedBarChart
              data={WEEK_HOURS}
              xKey="day"
              yKey="hours"
              height={150}
              valueSuffix="h"
              highlightIndex={TODAY_INDEX}
              yFormat={(n) => `${n}h`}
            />

            <div className="mt-4 flex items-center justify-between border-t border-(--border-subtle) pt-4 text-xs text-muted-foreground">
              <span>Today: <strong className="text-(--text-primary) tabular-nums"><AnimatedCounter value={todayHours} decimals={1} suffix="h" /></strong></span>
              <span>Unbilled value: <strong className="text-(--text-primary) tabular-nums"><AnimatedCounter value={unbilledValue} prefix="$" /></strong></span>
            </div>
          </div>
        </div>

        {/* Today's entries */}
        <section aria-labelledby="today-heading">
          <div className="flex items-center justify-between mb-3">
            <h2 id="today-heading" className="text-sm font-semibold">Today&apos;s Entries</h2>
            <Button size="sm" variant="ghost" onClick={openCreate}>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              Add entry
            </Button>
          </div>

          <div className="rounded-xl border border-(--border-subtle) bg-(--bg-elevated) divide-y divide-(--border-subtle)">
            {todayEntries.length > 0 ? todayEntries.map((entry) => (
              <button
                type="button"
                key={entry.id}
                onClick={() => openEdit(entry)}
                className="flex w-full cursor-pointer items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-tint/3 focus-visible:outline-none focus-visible:bg-tint/3 sm:items-center sm:gap-4 sm:px-5 sm:py-4"
              >
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-(--brand-accent)/10">
                  <Clock className="h-4 w-4" style={{ color: "var(--brand-accent-text)" }} aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-(--text-primary) truncate">{entry.description}</p>
                  <p className="truncate text-xs text-muted-foreground">{entry.matterName}</p>
                  {/* Mobile-only meta strip */}
                  <div className="mt-1.5 flex items-center gap-2 text-xs sm:hidden">
                    <span className="font-mono text-muted-foreground">{entry.taskCode}</span>
                    <span className="text-(--text-tertiary)">·</span>
                    <span className="font-semibold text-(--text-primary) tabular-nums">{entry.hours}h</span>
                    <span className="text-(--text-tertiary)">·</span>
                    <span className="font-semibold text-[var(--severity-success)] tabular-nums">${(entry.hours * entry.rate).toLocaleString("en-US")}</span>
                  </div>
                </div>
                {/* Desktop right column */}
                <div className="hidden sm:flex items-center gap-4 shrink-0 text-xs text-muted-foreground">
                  <span className="font-mono">{entry.taskCode}</span>
                  <span className="font-semibold text-(--text-primary)">{entry.hours}h</span>
                  <span className="text-[var(--severity-success)]">${(entry.hours * entry.rate).toLocaleString("en-US")}</span>
                </div>
              </button>
            )) : (
              <div className="py-12 text-center text-sm text-muted-foreground">
                No entries for today. Start the timer or add manually.
              </div>
            )}
          </div>
        </section>

        {/* All unbilled entries */}
        <section aria-labelledby="unbilled-heading">
          <div className="flex items-center justify-between mb-3">
            <h2 id="unbilled-heading" className="text-sm font-semibold">
              All Unbilled Entries
              <span className="ml-2 text-xs font-normal text-muted-foreground">({unbilledEntries.length})</span>
            </h2>
            <Button size="sm" variant="outline">Generate invoice</Button>
          </div>

          {/* Mobile: stacked card list */}
          <div className="sm:hidden rounded-xl border border-(--border-subtle) bg-(--bg-elevated) divide-y divide-(--border-subtle)">
            {unbilledEntries.map((entry) => (
              <button
                type="button"
                key={entry.id}
                onClick={() => openEdit(entry)}
                className="flex w-full cursor-pointer flex-col gap-1.5 px-4 py-3 text-left transition-colors hover:bg-tint/3 focus-visible:outline-none focus-visible:bg-tint/3"
              >
                <div className="flex items-start justify-between gap-3">
                  <p className="text-sm font-medium text-(--text-primary) line-clamp-2">{entry.description}</p>
                  <span className="shrink-0 text-xs font-semibold text-[var(--severity-success)] tabular-nums">
                    ${(entry.hours * entry.rate).toLocaleString("en-US")}
                  </span>
                </div>
                <p className="truncate text-xs text-muted-foreground">{entry.matterName}</p>
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{entry.date.replace(", 2026", "")}</span>
                  <span className="text-(--text-tertiary)">·</span>
                  <span className="font-mono">{entry.taskCode}</span>
                  <span className="text-(--text-tertiary)">·</span>
                  <span className="font-semibold text-(--text-primary) tabular-nums">{entry.hours}h</span>
                </div>
              </button>
            ))}
            <div className="flex items-center justify-between bg-tint/3 px-4 py-3">
              <span className="text-sm font-semibold">Total unbilled</span>
              <span className="text-sm font-bold text-[var(--severity-success)] tabular-nums">${unbilledValue.toLocaleString("en-US")}</span>
            </div>
          </div>

          {/* Desktop: table */}
          <div className="hidden sm:block rounded-xl border border-(--border-subtle) bg-(--bg-elevated) overflow-x-auto">
            <table className="w-full min-w-[720px] table-fixed">
              <colgroup>
                <col className="w-[8.33%]" />
                <col className="w-[33.33%]" />
                <col className="w-[25%]" />
                <col className="w-[8.33%]" />
                <col className="w-[8.33%]" />
                <col className="w-[16.67%]" />
              </colgroup>
              <thead>
                <tr className="bg-tint/3 text-[10px] uppercase tracking-widest text-muted-foreground">
                  <th scope="col" className="px-5 py-2.5 text-left font-medium">Date</th>
                  <th scope="col" className="px-5 py-2.5 text-left font-medium">Description</th>
                  <th scope="col" className="px-5 py-2.5 text-left font-medium">Matter</th>
                  <th scope="col" className="px-5 py-2.5 text-right font-medium">Code</th>
                  <th scope="col" className="px-5 py-2.5 text-right font-medium">Hours</th>
                  <th scope="col" className="px-5 py-2.5 text-right font-medium">Value</th>
                </tr>
              </thead>
              <tbody>
                {unbilledEntries.map((entry) => (
                  <tr
                    key={entry.id}
                    onClick={() => openEdit(entry)}
                    className="cursor-pointer border-t border-(--border-subtle) hover:bg-tint/3 transition-colors"
                  >
                    <td className="px-5 py-3.5 text-xs text-muted-foreground whitespace-nowrap">{entry.date.replace(", 2026", "")}</td>
                    <td className="px-5 py-3.5 text-(--text-primary) text-xs truncate max-w-0">{entry.description}</td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground truncate max-w-0">{entry.matterName}</td>
                    <td className="px-5 py-3.5 text-right font-mono text-xs text-muted-foreground">{entry.taskCode}</td>
                    <td className="px-5 py-3.5 text-right text-xs font-semibold text-(--text-primary)">{entry.hours}h</td>
                    <td className="px-5 py-3.5 text-right text-xs font-semibold text-[var(--severity-success)]">${(entry.hours * entry.rate).toLocaleString("en-US")}</td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-(--border-subtle) bg-tint/3">
                  <td colSpan={5} className="px-5 py-4 text-sm font-semibold">Total unbilled</td>
                  <td className="px-5 py-4 text-right text-sm font-bold text-[var(--severity-success)]">${unbilledValue.toLocaleString("en-US")}</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </section>
      </div>

      <TimeEntryPanel
        key={panelOpen ? (selected?.id ?? "create") : "closed"}
        entry={selected}
        matters={MATTERS}
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        onSave={handleSave}
        onCreate={handleCreate}
      />
    </>
  );
}
