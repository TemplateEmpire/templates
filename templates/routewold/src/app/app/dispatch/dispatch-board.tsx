"use client";

import { useEffect, useMemo, useState } from "react";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import {
  AlertTriangle,
  Clock,
  MapPin,
  Truck,
  X,
  Zap,
  Users,
  Package,
  ChevronRight,
  Fuel,
  CheckCircle2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import type {
  DispatchTask,
  Driver,
  Vehicle,
  Shipment,
} from "@/lib/mock-data";

/*
 * Dispatch Board.
 *
 * Three-panel layout:
 * - TOP-LEFT: mock fleet map with pickup/delivery markers and route line between
 *   them for the selected task.
 * - TOP-RIGHT: unassigned queue — click-to-assign interaction (simplified
 *   stand-in for drag-drop on desktop-only page).
 * - BOTTOM: driver swimlane Gantt chart — rows are drivers with active routes,
 *   cells are assigned tasks positioned by time window. Click a cell to select +
 *   focus on the map.
 *
 * Real-world fleet dispatchers use HTML5 drag-drop or react-dnd. Static export
 * makes full drag-drop less valuable as a demo — the click-to-assign flow
 * communicates the mental model without the library weight. Developers wanting
 * real drag-drop can bolt on `@dnd-kit/core` and keep this state machine.
 */

const DAY_START_H = 6; // 06:00
const DAY_END_H = 20; // 20:00
const DAY_SPAN_H = DAY_END_H - DAY_START_H;

function parseTimeWindow(window: string): { startPct: number; endPct: number } {
  const match = /^(\d{2}):(\d{2})-(\d{2}):(\d{2})$/.exec(window);
  if (!match) return { startPct: 0, endPct: 0 };
  const [, sh, sm, eh, em] = match;
  const startH = Number(sh) + Number(sm) / 60;
  const endH = Number(eh) + Number(em) / 60;
  return {
    startPct: ((startH - DAY_START_H) / DAY_SPAN_H) * 100,
    endPct: ((endH - DAY_START_H) / DAY_SPAN_H) * 100,
  };
}

const HOUR_MARKS = Array.from(
  { length: DAY_SPAN_H / 2 + 1 },
  (_, i) => DAY_START_H + i * 2,
);

interface DispatchBoardProps {
  tasks: DispatchTask[];
  drivers: Driver[];
  vehicles: Vehicle[];
  shipments: Shipment[];
}

export function DispatchBoard({
  tasks: initialTasks,
  drivers,
  vehicles,
  shipments,
}: DispatchBoardProps) {
  const [tasks, setTasks] = useState(initialTasks);
  const [selectedId, setSelectedId] = useState<string | null>(
    initialTasks.find((t) => t.status === "in-progress")?.id ?? null,
  );
  const [pendingAssign, setPendingAssign] = useState<string | null>(null);
  const { motionEnabled } = useMotionPreference();
  // SSR-safe hydration gate: render SSR markup first, mount SVG <animate>
  // child element only after first client commit to avoid element-shape
  // hydration mismatches when motionEnabled differs between SSR and client.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe hydration gate
  useEffect(() => setMounted(true), []);
  const animationActive = mounted && motionEnabled;

  const unassigned = tasks.filter((t) => t.status === "unassigned");
  const assigned = tasks.filter((t) => t.status !== "unassigned");

  // Drivers that should appear as swimlane rows — any driver currently
  // assigned to a task, plus any with an activeRouteId so empty
  // swimlanes still show (dispatcher can see who's free).
  const swimlaneDrivers = useMemo(() => {
    const ids = new Set<string>();
    assigned.forEach((t) => t.assignedDriverId && ids.add(t.assignedDriverId));
    drivers.forEach((d) => d.activeRouteId && ids.add(d.id));
    return drivers.filter((d) => ids.has(d.id));
  }, [assigned, drivers]);

  const selected = tasks.find((t) => t.id === selectedId) ?? null;
  const selectedShipment = selected
    ? shipments.find((s) => s.id === selected.shipmentId) ?? null
    : null;

  const priorityBadge = (priority: DispatchTask["priority"]) =>
    priority === "urgent" ? (
      <Badge variant="destructive" className="gap-1 text-[10px]">
        <AlertTriangle className="size-3" aria-hidden="true" />
        urgent
      </Badge>
    ) : priority === "low" ? (
      <Badge variant="default" className="text-[10px]">
        low
      </Badge>
    ) : (
      <Badge variant="blue" className="text-[10px]">
        normal
      </Badge>
    );

  const assignTaskTo = (taskId: string, driverId: string) => {
    const driver = drivers.find((d) => d.id === driverId);
    if (!driver) return;
    // Find a vehicle associated with this driver (first match) for demo.
    const vehicle =
      vehicles.find((v) => v.driverId === driverId) ?? vehicles[0];
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: "assigned",
              assignedDriverId: driverId,
              assignedVehicleId: vehicle.id,
            }
          : t,
      ),
    );
    setSelectedId(taskId);
    setPendingAssign(null);
  };

  const unassignTask = (taskId: string) => {
    setTasks((prev) =>
      prev.map((t) =>
        t.id === taskId
          ? {
              ...t,
              status: "unassigned",
              assignedDriverId: null,
              assignedVehicleId: null,
            }
          : t,
      ),
    );
  };

  return (
    <div className="space-y-4">
      {/* ── Header ──────────────────────────────────────────────────── */}
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1
            className="font-bold text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-2xl)" }}
          >
            Dispatch Board
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-tertiary)]">
            {tasks.length} tasks · {swimlaneDrivers.length} drivers active
          </p>
        </div>
        <div className="flex items-center gap-2">
          {unassigned.length > 0 ? (
            <Badge variant="destructive" className="gap-1">
              <AlertTriangle className="size-3" aria-hidden="true" />
              {unassigned.length} unassigned
            </Badge>
          ) : null}
          <Badge variant="blue">{assigned.length} active</Badge>
        </div>
      </div>

      {/* ── KPI strip ────────────────────────────────────────────────── */}
      <section
        className="grid grid-cols-2 gap-3 sm:grid-cols-4"
        aria-label="Today's dispatch metrics"
      >
        <StatCard
          label="Tasks today"
          numericValue={tasks.length}
          icon={Package}
          accent="blue"
          delta="+12%"
          deltaDir="up"
          deltaSemantic="up-good"
          sparkData={[18, 22, 19, 24, 21, 26, 24, tasks.length]}
          delay={0}
        />
        <StatCard
          label="On-time rate"
          numericValue={92}
          displaySuffix="%"
          icon={CheckCircle2}
          accent="green"
          delta="+3pt"
          deltaDir="up"
          deltaSemantic="up-good"
          sparkData={[87, 89, 86, 90, 88, 91, 90, 92]}
          delay={0.08}
        />
        <StatCard
          label="Fuel burn"
          numericValue={312}
          displayPrefix="£"
          icon={Fuel}
          accent="orange"
          delta="−6%"
          deltaDir="down"
          deltaSemantic="up-bad"
          sparkData={[340, 355, 328, 346, 332, 325, 318, 312]}
          delay={0.16}
        />
        <StatCard
          label="Open exceptions"
          numericValue={unassigned.length}
          icon={AlertTriangle}
          accent={unassigned.length > 0 ? "red" : "green"}
          delta={unassigned.length > 3 ? "+1" : "−1"}
          deltaDir={unassigned.length > 3 ? "up" : "down"}
          deltaSemantic="up-bad"
          sparkData={[5, 4, 6, 3, 4, 2, 3, unassigned.length]}
          delay={0.24}
        />
      </section>

      {/* ── Top: Map + Unassigned queue ─────────────────────────────── */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[1fr_340px]">
        {/* Map */}
        <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
          <div className="absolute left-3 top-3 z-10 flex items-center gap-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)]/80 px-2.5 py-1 text-xs backdrop-blur">
            <MapPin
              className="size-3 text-[var(--accent-text)]"
              aria-hidden="true"
            />
            <span className="text-[var(--text-secondary)]">
              London metro · {assigned.length} en route
            </span>
          </div>
          {/* Map is a visual redundancy of the unassigned queue + Gantt
              (both fully keyboard-navigable below), so the SVG markers
              are aria-hidden and skipped by AT. Keyboard users select
              tasks through the queue/Gantt buttons. SC 2.1.1 Keyboard. */}
          <svg
            viewBox="0 0 800 340"
            className="h-[340px] w-full"
            aria-hidden="true"
            role="presentation"
          >
            <pattern
              id="dispatch-grid"
              width="32"
              height="32"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 32 0 L 0 0 0 32"
                fill="none"
                stroke="currentColor"
                strokeWidth="0.5"
                className="text-[var(--border-subtle)]"
              />
            </pattern>
            <rect width="800" height="340" fill="url(#dispatch-grid)" />

            {/* Illustrative route outline for selected task */}
            {selected ? (
              <path
                d="M 120 80 Q 300 60 420 180 T 720 260"
                fill="none"
                stroke="var(--accent)"
                strokeWidth="2"
                strokeLinecap="round"
                strokeDasharray="4 6"
                opacity="0.5"
              />
            ) : null}

            {/* Task markers — positioned deterministically from task id */}
            {tasks.map((t, idx) => {
              // Seed a pseudo-position from the task index to keep layout stable.
              const x = 80 + ((idx * 137) % 660);
              const y = 60 + ((idx * 79) % 220);
              const isSelected = t.id === selectedId;
              const colour =
                t.status === "unassigned"
                  ? "var(--status-failed-text)"
                  : t.status === "in-progress"
                    ? "var(--accent)"
                    : "var(--alert-warning)";
              return (
                <g
                  key={t.id}
                  transform={`translate(${x}, ${y})`}
                  style={{ cursor: "pointer" }}
                  onClick={() => setSelectedId(t.id)}
                >
                  {isSelected ? (
                    <circle r="14" fill={colour} opacity="0.2">
                      {animationActive && (
                        <animate
                          attributeName="r"
                          values="10;18;10"
                          dur="2s"
                          repeatCount="indefinite"
                        />
                      )}
                    </circle>
                  ) : null}
                  <circle r="6" fill={colour} stroke="var(--bg-deep)" strokeWidth="2" />
                </g>
              );
            })}
          </svg>

          {/* Selected task detail strip */}
          {selected ? (
            <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
              <div className="flex items-center gap-2 text-xs">
                {priorityBadge(selected.priority)}
                <span className="font-mono text-[var(--text-tertiary)]">
                  {selected.shipmentId}
                </span>
                <span className="text-[var(--text-secondary)] truncate">
                  {selectedShipment?.description ?? "Shipment"}
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="ml-auto flex size-6 min-h-[24px] min-w-[24px] items-center justify-center rounded-md text-[var(--text-tertiary)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)]"
                  aria-label="Clear selection"
                >
                  <X className="size-3.5" aria-hidden="true" />
                </button>
              </div>
              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
                <span className="flex items-center gap-1">
                  <MapPin className="size-3" aria-hidden="true" />
                  {selected.pickupAddress}
                </span>
                <ChevronRight
                  className="size-3 text-[var(--text-tertiary)]"
                  aria-hidden="true"
                />
                <span className="flex items-center gap-1">
                  <MapPin className="size-3" aria-hidden="true" />
                  {selected.deliveryAddress}
                </span>
                <span className="flex items-center gap-1">
                  <Clock className="size-3" aria-hidden="true" />
                  {selected.timeWindow}
                </span>
              </div>
            </div>
          ) : null}
        </div>

        {/* Unassigned queue */}
        <aside
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          aria-labelledby="unassigned-heading"
        >
          <header className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
            <h2
              id="unassigned-heading"
              className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]"
            >
              <Package className="size-3.5" aria-hidden="true" />
              Unassigned
            </h2>
            <Badge variant="destructive" className="text-[10px]">
              {unassigned.length}
            </Badge>
          </header>
          {unassigned.length === 0 ? (
            <div className="p-6 text-center text-xs text-[var(--text-tertiary)]">
              <Zap
                className="mx-auto mb-2 size-5 text-[var(--accent-text)]"
                aria-hidden="true"
              />
              All tasks assigned
            </div>
          ) : (
            <ol className="space-y-2 p-3">
              {unassigned.map((t) => {
                const shipment = shipments.find((s) => s.id === t.shipmentId);
                const isPending = pendingAssign === t.id;
                return (
                  <li
                    key={t.id}
                    className={`rounded-lg border bg-[var(--bg-base)] ${
                      isPending
                        ? "border-[var(--accent)]"
                        : "border-[var(--border-subtle)]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedId(t.id);
                        setPendingAssign(isPending ? null : t.id);
                      }}
                      className="w-full p-3 text-left"
                      aria-expanded={isPending}
                    >
                      <span className="sr-only">Assign task</span>
                      <div className="flex items-center gap-2">
                        {priorityBadge(t.priority)}
                        <span className="font-mono text-[10px] text-[var(--text-tertiary)]">
                          {t.shipmentId}
                        </span>
                      </div>
                      <p className="mt-1.5 line-clamp-1 text-xs text-[var(--text-primary)]">
                        {shipment?.description ?? "Shipment"}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-[10px] text-[var(--text-tertiary)]">
                        <Clock className="size-2.5" aria-hidden="true" />
                        {t.timeWindow}
                      </p>
                    </button>
                    {isPending ? (
                      <div className="space-y-1 border-t border-[var(--border-subtle)] p-2">
                        <p className="px-1 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                          Assign to
                        </p>
                        {drivers.map((d) => (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => assignTaskTo(t.id, d.id)}
                            className="flex w-full min-h-[44px] items-center justify-between rounded-md px-2 py-1.5 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-elevated)]"
                          >
                            <span className="flex items-center gap-2">
                              <span className="flex size-5 items-center justify-center rounded-full bg-[var(--accent-subtle)] text-[10px] font-semibold text-[var(--accent-text)]">
                                {d.initials}
                              </span>
                              {d.name}
                            </span>
                            <span className="text-[10px] text-[var(--text-tertiary)]">
                              {d.deliveriesToday} today
                            </span>
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </li>
                );
              })}
            </ol>
          )}
        </aside>
      </div>

      {/* ── Bottom: Gantt swimlanes ─────────────────────────────────── */}
      <section
        className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
        aria-labelledby="gantt-heading"
      >
        <header className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
          <h2
            id="gantt-heading"
            className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]"
          >
            <Users className="size-3.5" aria-hidden="true" />
            Driver schedule: today
          </h2>
          <span className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
            {DAY_START_H.toString().padStart(2, "0")}:00 –{" "}
            {DAY_END_H.toString().padStart(2, "0")}:00
          </span>
        </header>

        <div className="overflow-x-auto">
          <div className="min-w-[720px]">
            {/* Hour ruler */}
            <div className="sticky top-0 z-10 grid grid-cols-[160px_1fr] border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]">
              <div className="px-4 py-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
                Driver
              </div>
              <div className="relative h-8">
                {HOUR_MARKS.map((h) => (
                  <span
                    key={h}
                    className="absolute top-2 -translate-x-1/2 font-mono text-[10px] text-[var(--text-tertiary)]"
                    style={{ left: `${((h - DAY_START_H) / DAY_SPAN_H) * 100}%` }}
                  >
                    {h.toString().padStart(2, "0")}
                  </span>
                ))}
              </div>
            </div>

            {/* Driver swimlanes */}
            {swimlaneDrivers.map((d, rowIdx) => {
              const driverTasks = assigned.filter(
                (t) => t.assignedDriverId === d.id,
              );
              return (
                <div
                  key={d.id}
                  className={`grid grid-cols-[160px_1fr] border-b border-[var(--border-subtle)] ${
                    rowIdx % 2 === 0 ? "bg-transparent" : "bg-[var(--bg-base)]/40"
                  }`}
                >
                  <div className="flex items-center gap-2 px-4 py-3 text-xs">
                    <span className="flex size-6 items-center justify-center rounded-full bg-[var(--accent-subtle)] text-[10px] font-semibold text-[var(--accent-text)]">
                      {d.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-medium text-[var(--text-primary)]">
                        {d.name}
                      </p>
                      <p className="text-[10px] text-[var(--text-tertiary)]">
                        {driverTasks.length} stop
                        {driverTasks.length === 1 ? "" : "s"}
                      </p>
                    </div>
                  </div>
                  <div className="relative h-12">
                    {/* Hour grid lines */}
                    {HOUR_MARKS.map((h) => (
                      <span
                        key={h}
                        className="absolute top-0 h-full w-px bg-[var(--border-subtle)]"
                        style={{
                          left: `${((h - DAY_START_H) / DAY_SPAN_H) * 100}%`,
                        }}
                      />
                    ))}
                    {/* Task blocks */}
                    {driverTasks.map((t) => {
                      const { startPct, endPct } = parseTimeWindow(
                        t.timeWindow,
                      );
                      const width = Math.max(endPct - startPct, 2);
                      const isSelected = t.id === selectedId;
                      const vehicle = vehicles.find(
                        (v) => v.id === t.assignedVehicleId,
                      );
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setSelectedId(t.id)}
                          className={`absolute top-1 flex h-10 items-center gap-1 overflow-hidden rounded border px-2 text-[10px] font-medium transition-transform hover:-translate-y-0.5 ${
                            t.priority === "urgent"
                              ? "border-[var(--status-failed-text)] bg-[var(--status-failed-bg)] text-[var(--status-failed-text)]"
                              : t.status === "in-progress"
                                ? "border-[var(--accent)] bg-[var(--accent-subtle)] text-[var(--accent-text)]"
                                : "border-[var(--alert-warning)]/40 bg-[var(--status-delayed-bg)] text-[var(--text-primary)]"
                          } ${isSelected ? "ring-2 ring-offset-1 ring-[var(--accent)] ring-offset-[var(--bg-surface)]" : ""}`}
                          style={{
                            left: `${startPct}%`,
                            width: `${width}%`,
                          }}
                        >
                          <span className="font-mono">{t.shipmentId}</span>
                          <span className="sr-only">{t.timeWindow}</span>
                          {vehicle ? (
                            <span className="ml-auto flex items-center gap-0.5">
                              <Truck className="size-2.5" aria-hidden="true" />
                              {vehicle.identifier}
                            </span>
                          ) : null}
                        </button>
                      );
                    })}
                    {driverTasks.length === 0 ? (
                      <span className="absolute inset-y-0 left-4 flex items-center text-[10px] text-[var(--text-tertiary)]">
                        No stops assigned
                      </span>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Selected task — full context strip */}
      {selected && selected.status !== "unassigned" ? (
        <section
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
          aria-label="Selected task details"
        >
          <div className="flex flex-wrap items-center gap-3">
            {priorityBadge(selected.priority)}
            <Badge
              variant={selected.status === "in-progress" ? "blue" : "default"}
            >
              {selected.status.replace("-", " ")}
            </Badge>
            <span className="font-mono text-xs text-[var(--text-tertiary)]">
              {selected.shipmentId}
            </span>
            <button
              type="button"
              onClick={() => unassignTask(selected.id)}
              className="ml-auto min-h-[24px] rounded-md border border-[var(--border-default)] px-2.5 py-1 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              Unassign
            </button>
          </div>
          <p className="mt-2 text-sm text-[var(--text-primary)]">
            {selected.notes}
          </p>
        </section>
      ) : null}
    </div>
  );
}
