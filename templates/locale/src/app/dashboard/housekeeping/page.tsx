/* DEMO_CONTENT
 * Housekeeping board with status filters, bulk-select, and bulk reassign.
 */
"use client";

import { useMemo, useState } from "react";
import { Sparkles, Brush, AlertCircle, MoonStar, UserPlus } from "lucide-react";
import { RoomStatusTile } from "@/components/dashboard/RoomStatusTile";
import { ROOMS, findProperty, type RoomStatus } from "@/lib/locale-mock-data";

type StatusFilter = "All" | RoomStatus;
const FILTERS: { id: StatusFilter; label: string; Icon: typeof Sparkles | null }[] = [
  { id: "All",        label: "All",        Icon: null },
  { id: "Clean",      label: "Clean",      Icon: Sparkles },
  { id: "Dirty",      label: "Dirty",      Icon: Brush },
  { id: "InProgress", label: "In progress", Icon: AlertCircle },
  { id: "DoNotDisturb", label: "DND",      Icon: MoonStar },
];

export default function HousekeepingPage() {
  const [filter, setFilter] = useState<StatusFilter>("All");
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const visibleRooms = useMemo(() => {
    if (filter === "All") return ROOMS;
    return ROOMS.filter((r) => r.status === filter);
  }, [filter]);

  const toggleRoom = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const counts = useMemo(() => {
    const c: Record<RoomStatus, number> = {
      Clean: 0,
      Dirty: 0,
      InProgress: 0,
      DoNotDisturb: 0,
    };
    for (const r of ROOMS) c[r.status] += 1;
    return c;
  }, []);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      {/* Header */}
      <header>
        <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
          Service
        </p>
        <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)] md:text-3xl">
          Housekeeping
        </h1>
        <p className="mt-1 text-sm text-[var(--text-tertiary)]">
          {ROOMS.length} units · {counts.Dirty} need cleaning · {counts.InProgress} in progress
        </p>
      </header>

      {/* Filter row + bulk action */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/8 bg-[var(--bg-surface)] p-3">
        <div role="group" aria-label="Filter by status" className="flex flex-wrap gap-1">
          {FILTERS.map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setFilter(id)}
              aria-pressed={filter === id}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                filter === id
                  ? "border border-[var(--brand-accent)]/30 bg-[var(--brand-accent)]/15 text-[var(--brand-accent-text)]"
                  : "border border-white/8 text-[var(--text-secondary)] hover:border-white/15"
              }`}
            >
              {Icon && <Icon className="h-3 w-3" aria-hidden="true" />}
              {label}
            </button>
          ))}
        </div>

        {selected.size > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-[var(--text-secondary)]">
              {selected.size} selected
            </span>
            <button
              type="button"
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-[var(--brand-accent)] px-3 py-1.5 text-xs font-semibold text-brand-accent-foreground transition-colors hover:bg-[var(--brand-accent-hover)]"
            >
              <UserPlus className="h-3 w-3" aria-hidden="true" />
              Reassign
            </button>
            <button
              type="button"
              onClick={() => setSelected(new Set())}
              className="inline-flex min-h-9 items-center rounded-lg border border-white/10 px-3 py-1.5 text-xs text-[var(--text-secondary)] transition-colors hover:border-white/20"
            >
              Clear
            </button>
          </div>
        )}
      </div>

      {/* Tile grid */}
      {visibleRooms.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-white/10 bg-[var(--bg-surface)] p-12 text-center">
          <p className="text-sm text-[var(--text-tertiary)]">No units match this filter.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {visibleRooms.map((room) => (
            <RoomStatusTile
              key={room.id}
              room={room}
              propertyName={findProperty(room.propertyId)?.name ?? room.propertyId}
              selected={selected.has(room.id)}
              onToggle={() => toggleRoom(room.id)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
