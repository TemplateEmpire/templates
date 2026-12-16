/* DEMO_CONTENT
 * Casewold — Matters Kanban.
 * Columns: Intake, Active, Review, Closing.
 * Cards are draggable between columns. Click any card to view / edit.
 */
"use client";

import { useState } from "react";
import {
  DndContext,
  DragEndEvent,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
  closestCenter,
} from "@dnd-kit/core";
import { Plus, Clock, DollarSign, GripVertical } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MatterPanel } from "@/components/dashboard/MatterPanel";
import { MATTERS } from "@/lib/dashboard-data";
import type { Matter, MatterStatus } from "@/lib/dashboard-data";

const COLUMNS: {
  status: MatterStatus;
  dotColor: string;
  hoverRing: string;
}[] = [
  { status: "Intake",  dotColor: "bg-[var(--severity-info)]",    hoverRing: "hover:ring-[var(--severity-info)]/30" },
  { status: "Active",  dotColor: "bg-[var(--severity-success)]", hoverRing: "hover:ring-[var(--severity-success)]/30" },
  { status: "Review",  dotColor: "bg-[var(--severity-warning)]", hoverRing: "hover:ring-[var(--severity-warning)]/30" },
  { status: "Closing", dotColor: "bg-[var(--severity-error)]",   hoverRing: "hover:ring-[var(--severity-error)]/30" },
];

function DeadlinePill({ days }: { days: number }) {
  const cls =
    days <= 7
      ? "[background:color-mix(in_srgb,var(--severity-error)_15%,transparent)] text-[var(--severity-error)] [border-color:color-mix(in_srgb,var(--severity-error)_30%,transparent)]"
      : days <= 14
      ? "[background:color-mix(in_srgb,var(--severity-warning)_15%,transparent)] text-[var(--severity-warning)] [border-color:color-mix(in_srgb,var(--severity-warning)_30%,transparent)]"
      : days <= 30
      ? "[background:color-mix(in_srgb,var(--severity-info)_10%,transparent)] text-[var(--severity-info)] [border-color:color-mix(in_srgb,var(--severity-info)_20%,transparent)]"
      : "bg-tint/5 text-(--text-tertiary) border-tint/10";
  return (
    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${cls}`}>
      {days}d
    </span>
  );
}

function MatterCard({
  matter,
  isDragging = false,
}: {
  matter: Matter;
  isDragging?: boolean;
}) {
  const billedPct = Math.round((matter.billedToDate / matter.totalFeeEstimate) * 100);
  return (
    <article
      className={`group rounded-xl border border-tint/8 bg-(--bg-surface) p-4 transition-all duration-200 cursor-pointer hover:border-(--brand-accent)/30 hover:shadow-[0_0_16px_var(--brand-glow)] ${
        isDragging ? "opacity-50 ring-2 ring-(--brand-accent)/40 shadow-xl rotate-1" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-2 mb-3">
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold text-(--text-primary) leading-snug line-clamp-2">
            {matter.name}
          </p>
          <p className="mt-0.5 text-[10px] text-(--text-tertiary)">{matter.client}</p>
        </div>
        <DeadlinePill days={matter.daysUntilDeadline} />
      </div>

      <div className="flex items-center justify-between text-[10px] text-(--text-tertiary)">
        <span className="rounded-full border border-tint/10 bg-tint/5 px-2 py-0.5">
          {matter.type}
        </span>
        <div className="flex items-center gap-3">
          {matter.unbilledHours > 0 && (
            <span className="flex items-center gap-1">
              <Clock className="h-3 w-3" aria-hidden="true" />
              {matter.unbilledHours}h
            </span>
          )}
          <span className="flex items-center gap-1">
            <DollarSign className="h-3 w-3" aria-hidden="true" />
            {billedPct}%
          </span>
        </div>
      </div>

      <div className="mt-2">
        <div
          className="h-1 rounded-full bg-tint/8"
          role="progressbar"
          aria-label={`${billedPct}% billed`}
          aria-valuenow={billedPct}
          aria-valuemin={0}
          aria-valuemax={100}
        >
          <div
            className="h-full rounded-full"
            style={{
              width: `${Math.min(100, billedPct)}%`,
              background: "var(--brand-accent)",
              transformOrigin: "left center",
              animation: "bar-grow 900ms cubic-bezier(0.22, 1, 0.36, 1) both",
            }}
          />
        </div>
      </div>

      {/* Drag handle hint — appears on hover */}
      <div className="mt-2 flex justify-end opacity-0 group-hover:opacity-40 transition-opacity" aria-hidden="true">
        <GripVertical className="h-3.5 w-3.5 text-(--text-tertiary)" />
      </div>
    </article>
  );
}

function DraggableCard({ matter, onOpen }: { matter: Matter; onOpen: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: matter.id,
  });

  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`, zIndex: 50 }
    : undefined;

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      role="button"
      tabIndex={0}
      className="rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
      onClick={() => {
        if (!isDragging) onOpen();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter") {
          e.preventDefault();
          onOpen();
          return;
        }
        listeners?.onKeyDown?.(e);
      }}
    >
      <span className="sr-only">Open matter</span>
      <MatterCard matter={matter} isDragging={isDragging} />
    </div>
  );
}

function DroppableColumn({
  status,
  dotColor,
  children,
  count,
}: {
  status: MatterStatus;
  dotColor: string;
  children: React.ReactNode;
  count: number;
}) {
  const { isOver, setNodeRef } = useDroppable({ id: status });
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2">
        <div className={`h-2 w-2 rounded-full ${dotColor}`} aria-hidden="true" />
        <span className="text-xs font-semibold uppercase tracking-wider text-(--text-secondary)">
          {status}
        </span>
        <span className="ml-auto text-xs text-(--text-tertiary)">{count}</span>
      </div>

      <div
        ref={setNodeRef}
        className={`flex min-h-[120px] flex-col gap-2 rounded-xl p-1 transition-all duration-150 ${
          isOver
            ? "bg-(--brand-accent)/[0.06] ring-1 ring-(--brand-accent)/30"
            : "bg-transparent"
        }`}
      >
        {children}
        {count === 0 && (
          <div className="rounded-xl border border-dashed border-tint/10 p-6 text-center">
            <p className="text-xs text-(--text-tertiary)">No matters</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default function MattersPage() {
  const [matters, setMatters] = useState<Matter[]>(MATTERS);
  const [search, setSearch] = useState("");
  const [panelOpen, setPanelOpen] = useState(false);
  const [selectedMatter, setSelectedMatter] = useState<Matter | null>(null);
  const [activeDragId, setActiveDragId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor)
  );

  const filtered = matters.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.client.toLowerCase().includes(search.toLowerCase())
  );

  const activeMatter = activeDragId ? matters.find((m) => m.id === activeDragId) ?? null : null;

  function openCreate() {
    setSelectedMatter(null);
    setPanelOpen(true);
  }

  function openEdit(matter: Matter) {
    setSelectedMatter(matter);
    setPanelOpen(true);
  }

  function handleSave(updated: Matter) {
    setMatters((prev) => prev.map((m) => (m.id === updated.id ? updated : m)));
  }

  function handleCreate(created: Matter) {
    setMatters((prev) => [created, ...prev]);
  }

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveDragId(null);
    if (!over) return;
    const newStatus = over.id as MatterStatus;
    setMatters((prev) =>
      prev.map((m) => (m.id === active.id ? { ...m, status: newStatus } : m))
    );
  }

  return (
    <>
      <div className="flex flex-col gap-6 h-full">
        {/* Header */}
        <header className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-(--text-tertiary)">Practice</p>
            <h1 className="text-2xl font-semibold tracking-tight text-(--text-primary)">Matters</h1>
            <p className="text-sm text-(--text-secondary)">
              {matters.filter((m) => m.status !== "Closed").length} active matters
            </p>
          </div>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
            <input
              type="search"
              placeholder="Search matters…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-9 w-full sm:w-48 rounded-lg border border-(--border-subtle) bg-(--bg-elevated) px-3 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)"
              aria-label="Search matters"
            />
            <Button size="sm" onClick={openCreate}>
              <Plus className="mr-1.5 h-4 w-4" aria-hidden="true" />
              New matter
            </Button>
          </div>
        </header>

        {/* Kanban */}
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={({ active }) => setActiveDragId(active.id as string)}
          onDragEnd={handleDragEnd}
          onDragCancel={() => setActiveDragId(null)}
        >
          <div className="grid gap-4 md:grid-cols-4 flex-1 min-h-0">
            {COLUMNS.map(({ status, dotColor }) => {
              const cards = filtered.filter((m) => m.status === status);
              return (
                <DroppableColumn key={status} status={status} dotColor={dotColor} count={cards.length}>
                  {cards.map((m) => (
                    <DraggableCard key={m.id} matter={m} onOpen={() => openEdit(m)} />
                  ))}
                </DroppableColumn>
              );
            })}
          </div>

          {/* Drag overlay — renders the ghost card while dragging */}
          <DragOverlay>
            {activeMatter ? (
              <div className="rotate-1 scale-105">
                <MatterCard matter={activeMatter} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>

      <MatterPanel
        key={panelOpen ? (selectedMatter?.id ?? "create") : "closed"}
        matter={selectedMatter}
        open={panelOpen}
        onClose={() => setPanelOpen(false)}
        onSave={handleSave}
        onCreate={handleCreate}
      />
    </>
  );
}
