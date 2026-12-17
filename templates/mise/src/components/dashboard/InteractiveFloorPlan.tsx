"use client";

import { useState, useMemo, useId } from "react";
import {
  DndContext,
  PointerSensor,
  KeyboardSensor,
  TouchSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  DragOverlay,
  type DragEndEvent,
  type DragStartEvent,
  pointerWithin,
} from "@dnd-kit/core";
import { restrictToWindowEdges } from "@dnd-kit/modifiers";
import { Users, Clock, GripVertical, Undo2 } from "lucide-react";
import {
  TABLES as INITIAL_TABLES,
  WALK_IN_QUEUE as INITIAL_WALK_INS,
  type Table,
  type TableState,
  type WalkIn,
} from "@/lib/dashboard-data";

/** Runtime extension of Table — when a walk-in is seated, we remember
 *  the originating walk-in so the host can return them to the queue
 *  if they were dropped onto the wrong table. */
type FloorTable = Table & { seatedFrom?: WalkIn };

const STATE_SEV: Record<TableState, "success" | "warning" | "info" | "error"> = {
  available: "success",
  seated: "warning",
  reserved: "info",
  dirty: "error",
};

const STATE_LABEL: Record<TableState, string> = {
  available: "Available",
  reserved: "Reserved",
  seated: "Seated",
  dirty: "Dirty",
};

/**
 * InteractiveFloorPlan — premium drag-and-drop floor plan.
 *
 * Drag a walk-in chip from the queue strip on the left onto any
 * Available table on the floor plan. Click a table for the action
 * panel (seat reservation, mark dirty, mark cleaned, etc.). The two
 * gestures are complementary: drag is for the walk-in flow, click is
 * for state transitions on already-tracked tables.
 *
 * Accessibility:
 *  - Pointer + touch + keyboard sensors via @dnd-kit
 *  - Tab through walk-in chips, Space/Enter to start drag, arrow keys
 *    to navigate drop targets, Space/Enter to drop, Escape to cancel
 *  - Live announcements via @dnd-kit's screen-reader instructions
 *  - Reduced-motion: drag still works (operationally critical), but
 *    drop transition animation is suppressed by the global CSS reset
 */
export function InteractiveFloorPlan() {
  const [tables, setTables] = useState<FloorTable[]>(INITIAL_TABLES);
  const [queue, setQueue] = useState<WalkIn[]>(INITIAL_WALK_INS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeWalkInId, setActiveWalkInId] = useState<string | null>(null);
  const announceId = useId();

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(TouchSensor,   { activationConstraint: { delay: 200, tolerance: 8 } }),
    useSensor(KeyboardSensor),
  );

  const activeWalkIn = useMemo(
    () => queue.find((w) => w.id === activeWalkInId) ?? null,
    [queue, activeWalkInId],
  );

  const selected = tables.find((t) => t.id === selectedId) ?? null;

  function handleDragStart(event: DragStartEvent) {
    setActiveWalkInId(String(event.active.id));
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveWalkInId(null);
    if (!over) return;

    const walkIn = queue.find((w) => w.id === String(active.id));
    const target = tables.find((t) => t.id === String(over.id));
    if (!walkIn || !target) return;
    if (target.state !== "available") return; // safety — droppable is also gated below

    // Seat the walk-in on the target table. The walk-in leaves the
    // queue, but we keep its record on the table so the host can put
    // them back if they hit the wrong tile.
    setTables((prev) =>
      prev.map((t) =>
        t.id === target.id
          ? {
              ...t,
              state: "seated",
              party: walkIn.party,
              meta: `seated · ${walkIn.guest}`,
              seatedFrom: walkIn,
            }
          : t,
      ),
    );
    setQueue((prev) => prev.filter((w) => w.id !== walkIn.id));
    setSelectedId(target.id);
  }

  function clearTable(tableId: string, nextState: TableState) {
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId
          ? {
              ...t,
              state: nextState,
              party: nextState === "seated" ? t.party : null,
              meta:
                nextState === "available"
                  ? "open"
                  : nextState === "dirty"
                  ? "bussing"
                  : t.meta,
              // Drop the walk-in record once the table moves out of
              // the seated state by any other path.
              seatedFrom: undefined,
            }
          : t,
      ),
    );
  }

  /** Send a seated walk-in back to the queue. Used when the host
   *  drops a chip on the wrong tile. The table flips to dirty so
   *  the bussing flow stays honest. */
  function returnSeatedToQueue(tableId: string) {
    const table = tables.find((t) => t.id === tableId);
    if (!table?.seatedFrom) return;
    const walkIn = table.seatedFrom;
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId
          ? {
              ...t,
              state: "dirty",
              party: null,
              meta: "bussing",
              seatedFrom: undefined,
            }
          : t,
      ),
    );
    setQueue((prev) =>
      prev.some((w) => w.id === walkIn.id) ? prev : [...prev, walkIn],
    );
    setSelectedId(null);
  }

  return (
    <div className="rounded-2xl border border-white/8 bg-(--bg-surface) p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-display text-(--text-primary)" style={{ fontSize: "1.3rem", fontWeight: 500, letterSpacing: "-0.005em" }}>
            Floor plan <span className="italic text-(--text-tertiary)">tonight</span>
          </h2>
          <p className="mt-0.5 text-xs text-(--text-tertiary)">
            Drag a walk-in onto an Available table and release directly on the tile to seat. Wrong tile? Click the table and use <span className="italic">Return to walk-ins</span>.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {(Object.keys(STATE_LABEL) as TableState[]).map((s) => (
            <div key={s} className="flex items-center gap-1.5">
              <span
                className="h-2 w-2 rounded-full"
                style={{ background: `var(--severity-${STATE_SEV[s]})` }}
                aria-hidden="true"
              />
              <span className="text-[10px] uppercase tracking-[0.18em] text-(--text-tertiary)">
                {STATE_LABEL[s]}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* SR-only announcements live region */}
      <p id={announceId} className="sr-only" role="status" aria-live="polite">
        {activeWalkIn ? `Dragging ${activeWalkIn.guest}, party of ${activeWalkIn.party}` : ""}
      </p>

      <DndContext
        sensors={sensors}
        collisionDetection={pointerWithin}
        modifiers={[restrictToWindowEdges]}
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        accessibility={{
          announcements: {
            onDragStart: ({ active }) => {
              const w = queue.find((x) => x.id === String(active.id));
              return w ? `Picked up walk-in ${w.guest}, party of ${w.party}.` : "Picked up walk-in.";
            },
            onDragOver: ({ active, over }) => {
              if (!over) return undefined;
              const w = queue.find((x) => x.id === String(active.id));
              const t = tables.find((x) => x.id === String(over.id));
              if (!w || !t) return undefined;
              return t.state === "available"
                ? `Walk-in ${w.guest} is over Table ${t.label}, available: release to seat.`
                : `Walk-in ${w.guest} is over Table ${t.label}, ${STATE_LABEL[t.state]}, not a valid drop target.`;
            },
            onDragEnd: ({ active, over }) => {
              if (!over) return "Drag cancelled, walk-in returned to the queue.";
              const w = queue.find((x) => x.id === String(active.id));
              const t = tables.find((x) => x.id === String(over.id));
              if (!w || !t) return undefined;
              return t.state === "available"
                ? `Walk-in ${w.guest} seated at Table ${t.label}.`
                : `Drop cancelled, Table ${t.label} was not available.`;
            },
            onDragCancel: () => "Drag cancelled.",
          },
        }}
      >
        <div className="grid gap-5 lg:grid-cols-[180px_1fr]">
          {/* ── Walk-in queue strip ─────────────────────────────── */}
          <aside className="rounded-xl border border-white/8 bg-(--bg-deep) p-3">
            <header className="mb-3 flex items-center justify-between">
              <p className="font-display text-(--text-primary)" style={{ fontSize: "0.9rem", fontWeight: 500 }}>
                Walk-ins
              </p>
              <span
                className="rounded-full bg-(--brand-accent)/15 px-1.5 py-0.5 text-[10px] font-semibold text-(--brand-accent-text)"
                aria-label={`${queue.length} walk-ins waiting`}
              >
                {queue.length}
              </span>
            </header>
            {queue.length === 0 ? (
              <p className="rounded-lg border border-dashed border-white/8 px-3 py-6 text-center text-[11px] italic text-(--text-tertiary)">
                Queue clear
              </p>
            ) : (
              <ul className="flex flex-col gap-2" aria-label="Walk-in queue, drag onto an available table to seat">
                {queue.map((w) => (
                  <li key={w.id}>
                    <WalkInChip walkIn={w} dimmed={w.id === activeWalkInId} />
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-3 text-[10px] italic text-(--text-tertiary) leading-snug">
              Drag onto any Available table, or focus a chip and press Space, then arrow-keys to a table.
            </p>
          </aside>

          {/* ── Floor plan grid ─────────────────────────────────── */}
          <div
            className="grid grid-cols-[repeat(auto-fill,minmax(7rem,1fr))] gap-3"
            role="group"
            aria-label="Floor plan tables"
          >
            {tables.map((t) => (
              <FloorTableTile
                key={t.id}
                table={t}
                selected={selectedId === t.id}
                draggingActive={Boolean(activeWalkInId)}
                onSelect={() => setSelectedId(t.id === selectedId ? null : t.id)}
              />
            ))}
          </div>
        </div>

        {/* Floating drag preview — premium glowing chip */}
        <DragOverlay dropAnimation={{ duration: 220, easing: "cubic-bezier(0.22, 1, 0.36, 1)" }}>
          {activeWalkIn ? <WalkInChipPreview walkIn={activeWalkIn} /> : null}
        </DragOverlay>
      </DndContext>

      {/* Detail panel — shown when a table is selected */}
      {selected && (
        <div
          className="mt-5 rounded-xl border border-(--brand-accent)/20 bg-(--brand-accent)/5 p-4"
          aria-live="polite"
        >
          <div className="mb-3 flex items-center justify-between">
            <p className="font-display text-(--text-primary)" style={{ fontSize: "1rem", fontWeight: 500 }}>
              Table {selected.label} <span className="italic text-(--text-tertiary)">- {STATE_LABEL[selected.state]}</span>
            </p>
            <span className="text-xs text-(--text-tertiary)">{selected.meta}</span>
          </div>
          <p className="mb-4 text-xs text-(--text-secondary)">
            Capacity {selected.capacity} · {selected.party ? `Party of ${selected.party}` : "No party seated"}
          </p>
          <div className="flex flex-wrap gap-2">
            {selected.state === "available" && (
              <ActionButton label="Reserve manually" onClick={() => clearTable(selected.id, "reserved")} />
            )}
            {selected.state === "reserved" && (
              <>
                <ActionButton label="Seat reservation" onClick={() => clearTable(selected.id, "seated")} />
                <ActionButton label="Mark no-show" variant="ghost" onClick={() => clearTable(selected.id, "available")} />
              </>
            )}
            {selected.state === "seated" && (
              <>
                <ActionButton label="Print bill" />
                <ActionButton label="Mark dirty" variant="ghost" onClick={() => clearTable(selected.id, "dirty")} />
                {selected.seatedFrom && (
                  <ActionButton
                    label="Return to walk-ins"
                    icon={<Undo2 className="h-3 w-3" aria-hidden="true" />}
                    variant="ghost"
                    onClick={() => returnSeatedToQueue(selected.id)}
                  />
                )}
              </>
            )}
            {selected.state === "dirty" && (
              <ActionButton label="Mark cleaned" onClick={() => clearTable(selected.id, "available")} />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

/* ── Walk-in chip (draggable) ──────────────────────────────────── */

function WalkInChip({ walkIn, dimmed }: { walkIn: WalkIn; dimmed: boolean }) {
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({
    id: walkIn.id,
  });

  return (
    <div
      ref={setNodeRef}
      {...attributes}
      {...listeners}
      className={`group cursor-grab touch-none select-none rounded-lg border border-white/10 bg-(--bg-elevated) p-2.5 transition-all ${
        isDragging || dimmed
          ? "opacity-30"
          : "hover:border-(--brand-accent)/35 hover:bg-(--bg-surface) hover:shadow-[0_0_18px_var(--brand-glow)]"
      } focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)`}
    >
      <div className="mb-1 flex items-start justify-between">
        <p className="font-display text-(--text-primary)" style={{ fontSize: "0.85rem", fontWeight: 500 }}>
          {walkIn.guest}
        </p>
        <GripVertical
          className="h-3.5 w-3.5 text-(--text-tertiary) opacity-0 group-hover:opacity-100 transition-opacity"
          aria-hidden="true"
        />
      </div>
      <div className="flex items-center gap-2 text-[10px] text-(--text-tertiary)">
        <span className="inline-flex items-center gap-1">
          <Users className="h-2.5 w-2.5" aria-hidden="true" />
          <span className="sr-only">Party of </span>
          {walkIn.party}
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-2.5 w-2.5" aria-hidden="true" />
          <span className="sr-only">, waiting </span>
          {walkIn.waitMinutes}
          <span aria-hidden="true">m</span>
          <span className="sr-only"> minutes</span>
        </span>
      </div>
      {walkIn.note && (
        <p className="mt-1 text-[10px] italic text-(--text-tertiary) leading-tight">{walkIn.note}</p>
      )}
      <span className="sr-only">. Press Space to start dragging.</span>
    </div>
  );
}

function WalkInChipPreview({ walkIn }: { walkIn: WalkIn }) {
  return (
    <div
      className="rotate-[-2deg] cursor-grabbing rounded-lg border border-(--brand-accent)/40 bg-(--bg-surface) p-2.5 shadow-[0_24px_48px_-12px_rgba(0,0,0,0.6),_0_0_40px_var(--brand-glow)]"
      style={{ width: 168 }}
      role="presentation"
    >
      <p className="font-display text-(--text-primary)" style={{ fontSize: "0.85rem", fontWeight: 500 }}>
        {walkIn.guest}
      </p>
      <div className="mt-1 flex items-center gap-2 text-[10px] text-(--brand-accent-text)">
        <span className="inline-flex items-center gap-1">
          <Users className="h-2.5 w-2.5" aria-hidden="true" />
          {walkIn.party}
        </span>
        <span aria-hidden="true">·</span>
        <span className="inline-flex items-center gap-1">
          <Clock className="h-2.5 w-2.5" aria-hidden="true" />
          {walkIn.waitMinutes}m
        </span>
      </div>
    </div>
  );
}

/* ── Floor table tile (drop target on Available; click select on all) ── */

function FloorTableTile({
  table,
  selected,
  draggingActive,
  onSelect,
}: {
  table: FloorTable;
  selected: boolean;
  draggingActive: boolean;
  onSelect: () => void;
}) {
  const sev = STATE_SEV[table.state];
  const stateLabel = STATE_LABEL[table.state];
  const isDroppable = table.state === "available";

  const { isOver, setNodeRef } = useDroppable({
    id: table.id,
    disabled: !isDroppable,
  });

  const showDroppableHint = draggingActive && isDroppable;

  return (
    <div ref={setNodeRef} className="relative">
      {/* Drop-target glow ring — only when dragging is active AND tile is droppable */}
      {showDroppableHint && (
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute -inset-0.5 rounded-2xl border-2 transition-all duration-200 ${
            isOver
              ? "border-(--brand-accent) shadow-[0_0_36px_var(--brand-glow),inset_0_0_22px_var(--brand-glow)]"
              : "border-(--brand-accent)/70 shadow-[0_0_18px_var(--brand-glow)] animate-pulse"
          }`}
          style={{ animationDuration: isOver ? "0s" : "1.4s" }}
        />
      )}

      {/* Subtle "Drop here" badge — only when dragging is active AND tile is droppable */}
      {showDroppableHint && !isOver && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute right-2 top-2 z-20 rounded-full bg-(--brand-accent) px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.18em] text-(--color-primary-foreground) shadow-[0_0_18px_var(--brand-glow)]"
        >
          Drop
        </span>
      )}

      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        className={`relative z-10 flex w-full flex-col items-start gap-1 rounded-2xl border p-4 text-left transition-all ${
          selected
            ? "border-(--brand-accent) shadow-[0_0_18px_var(--brand-glow)]"
            : showDroppableHint
            ? "border-(--brand-accent)/40"
            : "border-white/8 hover:border-white/20"
        }`}
        style={{
          background: selected
            ? "color-mix(in srgb, var(--brand-accent) 8%, var(--bg-elevated))"
            : showDroppableHint
            ? "color-mix(in srgb, var(--brand-accent) 10%, var(--bg-elevated))"
            : `color-mix(in srgb, var(--severity-${sev}) 6%, var(--bg-elevated))`,
        }}
      >
        <div className="flex w-full flex-wrap items-baseline justify-between gap-x-1.5">
          <span
            className="font-display text-base font-bold tracking-wider"
            style={{ color: `var(--severity-${sev})` }}
          >
            <span className="sr-only">Table </span>
            {table.label}
          </span>
          <span className="text-[10px] uppercase tracking-[0.18em] text-(--text-tertiary)">
            {table.capacity} seats
          </span>
        </div>
        <p className="text-sm text-(--text-primary)">
          {table.party ? `Party of ${table.party}` : "Open"}
        </p>
        <span className="text-[10px] italic text-(--text-tertiary)">{table.meta}</span>
        <span
          className="mt-auto rounded-full border px-1.5 py-0.5 text-[10px] font-semibold"
          style={{
            color: `var(--severity-${sev})`,
            background: `color-mix(in srgb, var(--severity-${sev}) 10%, transparent)`,
            borderColor: `color-mix(in srgb, var(--severity-${sev}) 25%, transparent)`,
          }}
        >
          {stateLabel}
        </span>
        {isDroppable && draggingActive && <span className="sr-only">Drop target available.</span>}
      </button>
    </div>
  );
}

function ActionButton({
  label,
  onClick,
  variant = "default",
  icon,
}: {
  label: string;
  onClick?: () => void;
  variant?: "default" | "ghost";
  icon?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
        variant === "default"
          ? "bg-(--brand-accent) text-(--color-primary-foreground) hover:bg-(--brand-accent-hover)"
          : "border border-white/15 text-(--text-secondary) hover:border-white/30 hover:text-(--text-primary)"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
