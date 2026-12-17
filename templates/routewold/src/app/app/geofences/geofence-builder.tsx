"use client";

import { useMemo, useRef, useState } from "react";
import {
  Plus,
  Trash2,
  Circle as CircleIcon,
  Hexagon,
  Bell,
  ShieldAlert,
  Clock,
  Truck,
  LogIn,
  LogOut,
  MapPin,
  Copy,
  Save,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";

/*
 * Geofence builder.
 *
 * Two shape types (polygon and radius), drag to reshape, rules builder.
 * Coordinates are a self-contained 0–400 / 0–260 SVG space — no Mapbox, no real
 * lat/lng. Swapping the <svg> for a real map is a one-component change (replace
 * the <g> that renders vertices).
 *
 * State is local. Saving is a no-op toast (developers wire to their API).
 */

type FenceShape =
  | { kind: "polygon"; vertices: { x: number; y: number }[] }
  | { kind: "radius"; centre: { x: number; y: number }; radius: number };

interface Fence {
  id: string;
  name: string;
  zone: "warehouse" | "customer" | "restricted" | "transfer-hub";
  shape: FenceShape;
  rules: Rule[];
}

interface Rule {
  id: string;
  trigger: "enter" | "exit" | "dwell-exceeded";
  action: "notify-dispatcher" | "alert-driver" | "log-only" | "require-approval";
  note?: string;
}

const ZONE_LABELS: Record<Fence["zone"], string> = {
  warehouse: "Warehouse",
  customer: "Customer",
  restricted: "Restricted",
  "transfer-hub": "Transfer hub",
};

const ZONE_COLOURS: Record<Fence["zone"], string> = {
  warehouse: "var(--accent)",
  customer: "var(--alert-warning)",
  restricted: "var(--status-failed-text)",
  "transfer-hub": "var(--status-picked-up-text)",
};

const INITIAL_FENCES: Fence[] = [
  {
    id: "gf1",
    name: "Stratford Depot",
    zone: "warehouse",
    shape: {
      kind: "polygon",
      vertices: [
        { x: 60, y: 60 },
        { x: 180, y: 50 },
        { x: 210, y: 130 },
        { x: 130, y: 170 },
        { x: 50, y: 140 },
      ],
    },
    rules: [
      {
        id: "r1",
        trigger: "enter",
        action: "log-only",
        note: "Auto-timestamp depot arrivals",
      },
      {
        id: "r2",
        trigger: "exit",
        action: "notify-dispatcher",
        note: "Confirm driver has route sheet",
      },
    ],
  },
  {
    id: "gf2",
    name: "Canary Wharf delivery zone",
    zone: "customer",
    shape: {
      kind: "radius",
      centre: { x: 300, y: 170 },
      radius: 55,
    },
    rules: [
      {
        id: "r3",
        trigger: "enter",
        action: "alert-driver",
        note: "Parking window is 45 minutes max",
      },
    ],
  },
  {
    id: "gf3",
    name: "M25 congestion charge zone",
    zone: "restricted",
    shape: {
      kind: "polygon",
      vertices: [
        { x: 220, y: 40 },
        { x: 330, y: 60 },
        { x: 360, y: 130 },
        { x: 280, y: 170 },
        { x: 210, y: 110 },
      ],
    },
    rules: [
      {
        id: "r4",
        trigger: "enter",
        action: "require-approval",
        note: "HGVs > 7.5t need dispatcher sign-off",
      },
    ],
  },
  {
    id: "gf4",
    name: "Heathrow cargo gate",
    zone: "transfer-hub",
    shape: {
      kind: "radius",
      centre: { x: 100, y: 220 },
      radius: 42,
    },
    rules: [
      {
        id: "r5",
        trigger: "dwell-exceeded",
        action: "notify-dispatcher",
        note: "Dwell > 90 min triggers alert",
      },
    ],
  },
];

export function GeofenceBuilder() {
  const [fences, setFences] = useState<Fence[]>(INITIAL_FENCES);
  const [selectedId, setSelectedId] = useState<string>(INITIAL_FENCES[0].id);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const drag = useRef<
    | {
        fenceId: string;
        kind: "vertex";
        index: number;
      }
    | {
        fenceId: string;
        kind: "radius";
      }
    | null
  >(null);

  const selected = fences.find((f) => f.id === selectedId) ?? fences[0];

  const onPointerDown = (
    e: React.PointerEvent<SVGElement>,
    payload: NonNullable<typeof drag.current>,
  ) => {
    drag.current = payload;
    (e.target as SVGElement).setPointerCapture?.(e.pointerId);
  };

  const svgCoords = (e: React.PointerEvent<SVGSVGElement>) => {
    const svg = svgRef.current;
    if (!svg) return { x: 0, y: 0 };
    const rect = svg.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 400;
    const y = ((e.clientY - rect.top) / rect.height) * 260;
    return { x: Math.max(8, Math.min(392, x)), y: Math.max(8, Math.min(252, y)) };
  };

  const onPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!drag.current) return;
    const { x, y } = svgCoords(e);
    setFences((prev) =>
      prev.map((f) => {
        if (f.id !== drag.current!.fenceId) return f;
        if (drag.current!.kind === "vertex" && f.shape.kind === "polygon") {
          const next = [...f.shape.vertices];
          next[drag.current!.index] = { x, y };
          return { ...f, shape: { ...f.shape, vertices: next } };
        }
        if (drag.current!.kind === "radius" && f.shape.kind === "radius") {
          const dx = x - f.shape.centre.x;
          const dy = y - f.shape.centre.y;
          const r = Math.max(20, Math.min(100, Math.hypot(dx, dy)));
          return { ...f, shape: { ...f.shape, radius: r } };
        }
        return f;
      }),
    );
  };

  const onPointerUp = () => {
    drag.current = null;
  };

  /** WCAG 2.2 SC 2.5.7 — keyboard alternative to drag. Arrow keys
   * nudge a vertex (or the radius handle) in 4px steps; shift+arrow
   * steps by 16px. Returns true when the event was handled so the
   * caller can preventDefault/stopPropagation. */
  const nudge = (
    payload: NonNullable<typeof drag.current>,
    e: React.KeyboardEvent<SVGCircleElement>,
  ): boolean => {
    const step = e.shiftKey ? 16 : 4;
    const dx =
      e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
    const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
    if (dx === 0 && dy === 0) return false;
    setFences((prev) =>
      prev.map((f) => {
        if (f.id !== payload.fenceId) return f;
        if (payload.kind === "vertex" && f.shape.kind === "polygon") {
          const next = [...f.shape.vertices];
          const v = next[payload.index];
          next[payload.index] = {
            x: Math.max(8, Math.min(392, v.x + dx)),
            y: Math.max(8, Math.min(252, v.y + dy)),
          };
          return { ...f, shape: { ...f.shape, vertices: next } };
        }
        if (payload.kind === "radius" && f.shape.kind === "radius") {
          const r = Math.max(20, Math.min(100, f.shape.radius + dx));
          return { ...f, shape: { ...f.shape, radius: r } };
        }
        return f;
      }),
    );
    return true;
  };

  const addRule = (fenceId: string) => {
    setFences((prev) =>
      prev.map((f) =>
        f.id === fenceId
          ? {
              ...f,
              rules: [
                ...f.rules,
                {
                  id: `r-${Date.now()}`,
                  trigger: "enter",
                  action: "log-only",
                  note: "",
                },
              ],
            }
          : f,
      ),
    );
  };

  const removeRule = (fenceId: string, ruleId: string) => {
    setFences((prev) =>
      prev.map((f) =>
        f.id === fenceId
          ? { ...f, rules: f.rules.filter((r) => r.id !== ruleId) }
          : f,
      ),
    );
  };

  const updateRule = (
    fenceId: string,
    ruleId: string,
    patch: Partial<Rule>,
  ) => {
    setFences((prev) =>
      prev.map((f) =>
        f.id === fenceId
          ? {
              ...f,
              rules: f.rules.map((r) => (r.id === ruleId ? { ...r, ...patch } : r)),
            }
          : f,
      ),
    );
  };

  const addFence = () => {
    const id = `gf-${Date.now()}`;
    const next: Fence = {
      id,
      name: "New geofence",
      zone: "customer",
      shape: {
        kind: "polygon",
        vertices: [
          { x: 150, y: 100 },
          { x: 250, y: 100 },
          { x: 250, y: 180 },
          { x: 150, y: 180 },
        ],
      },
      rules: [],
    };
    setFences((prev) => [...prev, next]);
    setSelectedId(id);
  };

  const deleteFence = (id: string) => {
    setFences((prev) => prev.filter((f) => f.id !== id));
    if (selectedId === id && fences.length > 1) {
      const other = fences.find((f) => f.id !== id);
      if (other) setSelectedId(other.id);
    }
  };

  const duplicateFence = (id: string) => {
    const src = fences.find((f) => f.id === id);
    if (!src) return;
    const copy: Fence = {
      ...src,
      id: `${src.id}-copy-${Date.now()}`,
      name: `${src.name} (copy)`,
      shape:
        src.shape.kind === "polygon"
          ? {
              kind: "polygon",
              vertices: src.shape.vertices.map((v) => ({
                x: v.x + 30,
                y: v.y + 30,
              })),
            }
          : {
              kind: "radius",
              centre: {
                x: src.shape.centre.x + 30,
                y: src.shape.centre.y + 30,
              },
              radius: src.shape.radius,
            },
      rules: src.rules.map((r) => ({ ...r, id: `${r.id}-copy` })),
    };
    setFences((prev) => [...prev, copy]);
    setSelectedId(copy.id);
  };

  const polygonPath = useMemo(
    () =>
      selected.shape.kind === "polygon"
        ? selected.shape.vertices
            .map((v, i) => `${i === 0 ? "M" : "L"} ${v.x} ${v.y}`)
            .join(" ") + " Z"
        : "",
    [selected],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <ShieldAlert
              className="size-4 text-[var(--accent-text)]"
              aria-hidden="true"
            />
            <span className="text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
              Geofencing
            </span>
          </div>
          <h1
            className="font-bold text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-2xl)" }}
          >
            Geofences
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-tertiary)]">
            Define zones around depots, customers, and restricted areas.
            Fire rules when vehicles cross the boundary.
          </p>
        </div>
        <button
          type="button"
          onClick={addFence}
          className="inline-flex h-10 items-center gap-1.5 rounded-md bg-[var(--accent)] px-4 text-sm font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
        >
          <Plus className="size-3.5" aria-hidden="true" />
          New geofence
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[260px_1fr_320px]">
        {/* Fence list */}
        <aside
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          aria-label="Geofences"
        >
          <header className="border-b border-[var(--border-subtle)] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--text-tertiary)]">
            {fences.length} fences
          </header>
          <ol className="space-y-1 p-2">
            {fences.map((f) => {
              const active = f.id === selectedId;
              return (
                <li key={f.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(f.id)}
                    className={`flex w-full items-start gap-2 rounded-md px-3 py-2 text-left text-sm transition-colors ${
                      active
                        ? "bg-[var(--bg-elevated)] text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-base)]"
                    }`}
                  >
                    <span
                      className="mt-1 size-2.5 shrink-0 rounded-sm"
                      style={{ backgroundColor: ZONE_COLOURS[f.zone] }}
                      aria-hidden="true"
                    />
                    <span className="flex-1">
                      <span className="block font-medium">{f.name}</span>
                      <span className="mt-0.5 block text-[10px] text-[var(--text-tertiary)]">
                        {ZONE_LABELS[f.zone]} · {f.rules.length} rule
                        {f.rules.length === 1 ? "" : "s"}
                      </span>
                    </span>
                    {f.shape.kind === "polygon" ? (
                      <Hexagon
                        className="mt-0.5 size-3 text-[var(--text-tertiary)]"
                        aria-hidden="true"
                      />
                    ) : (
                      <CircleIcon
                        className="mt-0.5 size-3 text-[var(--text-tertiary)]"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                </li>
              );
            })}
          </ol>
        </aside>

        {/* Editor canvas */}
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)]/80 px-2.5 py-1 text-xs backdrop-blur">
              <MapPin
                className="size-3 text-[var(--accent-text)]"
                aria-hidden="true"
              />
              <span className="text-[var(--text-secondary)]">
                {selected.name}
              </span>
              <Badge
                variant={
                  selected.zone === "restricted"
                    ? "destructive"
                    : selected.zone === "customer"
                      ? "warning"
                      : "blue"
                }
                className="text-[9px]"
              >
                {ZONE_LABELS[selected.zone]}
              </Badge>
            </div>
            <svg
              ref={svgRef}
              viewBox="0 0 400 260"
              className="block h-[380px] w-full touch-none"
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerUp}
              onPointerLeave={onPointerUp}
              aria-label="Geofence editor"
            >
              <pattern
                id="gf-grid"
                width="20"
                height="20"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 20 0 L 0 0 0 20"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="0.5"
                  className="text-[var(--border-subtle)]"
                />
              </pattern>
              <rect width="400" height="260" fill="url(#gf-grid)" />

              {/* All fences — faint */}
              {fences
                .filter((f) => f.id !== selectedId)
                .map((f) => {
                  const colour = ZONE_COLOURS[f.zone];
                  if (f.shape.kind === "polygon") {
                    const d =
                      f.shape.vertices
                        .map((v, i) => `${i === 0 ? "M" : "L"} ${v.x} ${v.y}`)
                        .join(" ") + " Z";
                    return (
                      <path
                        key={f.id}
                        d={d}
                        fill={colour}
                        fillOpacity="0.08"
                        stroke={colour}
                        strokeOpacity="0.35"
                        strokeDasharray="3 3"
                      />
                    );
                  }
                  return (
                    <circle
                      key={f.id}
                      cx={f.shape.centre.x}
                      cy={f.shape.centre.y}
                      r={f.shape.radius}
                      fill={colour}
                      fillOpacity="0.08"
                      stroke={colour}
                      strokeOpacity="0.35"
                      strokeDasharray="3 3"
                    />
                  );
                })}

              {/* Selected fence */}
              {selected.shape.kind === "polygon" ? (
                <>
                  <path
                    d={polygonPath}
                    fill={ZONE_COLOURS[selected.zone]}
                    fillOpacity="0.18"
                    stroke={ZONE_COLOURS[selected.zone]}
                    strokeWidth="2"
                  />
                  {selected.shape.vertices.map((v, i) => (
                    <g key={i} transform={`translate(${v.x}, ${v.y})`}>
                      <circle
                        r="10"
                        fill="var(--bg-deep)"
                        stroke={ZONE_COLOURS[selected.zone]}
                        strokeWidth="2"
                        style={{ cursor: "grab" }}
                        tabIndex={0}
                        role="button"
                        aria-label={`Vertex ${i + 1} of ${selected.name}: drag or arrow-keys to move`}
                        onPointerDown={(e) =>
                          onPointerDown(e, {
                            fenceId: selected.id,
                            kind: "vertex",
                            index: i,
                          })
                        }
                        onKeyDown={(e) => {
                          if (
                            nudge(
                              { fenceId: selected.id, kind: "vertex", index: i },
                              e,
                            )
                          ) {
                            e.preventDefault();
                          }
                        }}
                      />
                      <text
                        textAnchor="middle"
                        dominantBaseline="central"
                        fontSize="9"
                        fontFamily="system-ui"
                        fontWeight="600"
                        fill="var(--text-primary)"
                        pointerEvents="none"
                      >
                        {i + 1}
                      </text>
                    </g>
                  ))}
                </>
              ) : (
                <>
                  <circle
                    cx={selected.shape.centre.x}
                    cy={selected.shape.centre.y}
                    r={selected.shape.radius}
                    fill={ZONE_COLOURS[selected.zone]}
                    fillOpacity="0.18"
                    stroke={ZONE_COLOURS[selected.zone]}
                    strokeWidth="2"
                  />
                  <circle
                    cx={selected.shape.centre.x}
                    cy={selected.shape.centre.y}
                    r="4"
                    fill={ZONE_COLOURS[selected.zone]}
                  />
                  <circle
                    cx={selected.shape.centre.x + selected.shape.radius}
                    cy={selected.shape.centre.y}
                    r="10"
                    fill="var(--bg-deep)"
                    stroke={ZONE_COLOURS[selected.zone]}
                    strokeWidth="2"
                    style={{ cursor: "ew-resize" }}
                    tabIndex={0}
                    role="slider"
                    aria-label={`${selected.name} radius: drag or left/right arrow to resize`}
                    aria-valuemin={20}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(selected.shape.radius)}
                    onPointerDown={(e) =>
                      onPointerDown(e, {
                        fenceId: selected.id,
                        kind: "radius",
                      })
                    }
                    onKeyDown={(e) => {
                      if (nudge({ fenceId: selected.id, kind: "radius" }, e)) {
                        e.preventDefault();
                      }
                    }}
                  />
                </>
              )}
            </svg>
            <p className="border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-2 text-xs text-[var(--text-tertiary)]">
              {selected.shape.kind === "polygon"
                ? "Drag vertices, or Tab to a vertex and use arrow keys (Shift+arrow for 16px steps) to reshape"
                : "Drag the east-edge handle, or Tab to it and use ←/→ to resize"}
              {" · "}
              {selected.shape.kind === "polygon"
                ? `${selected.shape.vertices.length} vertices`
                : `${Math.round(selected.shape.radius)} px radius`}
            </p>
          </div>

          {/* Fence actions */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => duplicateFence(selected.id)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Copy className="size-3" aria-hidden="true" />
              Duplicate
            </button>
            <button
              type="button"
              onClick={() => deleteFence(selected.id)}
              className="inline-flex h-9 items-center gap-1.5 rounded-md border border-[var(--status-failed-text)]/30 bg-[var(--status-failed-bg)]/40 px-3 text-xs text-[var(--status-failed-text)] hover:bg-[var(--status-failed-bg)]"
            >
              <Trash2 className="size-3" aria-hidden="true" />
              Delete
            </button>
          </div>
        </div>

        {/* Rules panel */}
        <aside
          className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          aria-label="Rules"
        >
          <header className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
            <h2 className="flex items-center gap-1.5 text-sm font-semibold text-[var(--text-primary)]">
              <Bell className="size-3.5" aria-hidden="true" />
              Rules
            </h2>
            <span className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
              {selected.rules.length} active
            </span>
          </header>
          <div className="space-y-3 p-3">
            {selected.rules.map((rule) => (
              <RuleCard
                key={rule.id}
                rule={rule}
                onChange={(patch) => updateRule(selected.id, rule.id, patch)}
                onDelete={() => removeRule(selected.id, rule.id)}
              />
            ))}
            <button
              type="button"
              onClick={() => addRule(selected.id)}
              className="flex h-9 w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-[var(--border-default)] bg-transparent text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            >
              <Plus className="size-3" aria-hidden="true" />
              Add rule
            </button>
          </div>
          <footer className="border-t border-[var(--border-subtle)] p-3">
            <button
              type="button"
              className="flex h-10 w-full items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] text-sm font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
            >
              <Save className="size-3.5" aria-hidden="true" />
              Save geofence
            </button>
          </footer>
        </aside>
      </div>
    </div>
  );
}

function RuleCard({
  rule,
  onChange,
  onDelete,
}: {
  rule: Rule;
  onChange: (patch: Partial<Rule>) => void;
  onDelete: () => void;
}) {
  const TriggerIcon =
    rule.trigger === "enter"
      ? LogIn
      : rule.trigger === "exit"
        ? LogOut
        : Clock;
  const ActionIcon =
    rule.action === "notify-dispatcher"
      ? Bell
      : rule.action === "alert-driver"
        ? Truck
        : rule.action === "require-approval"
          ? ShieldAlert
          : MapPin;
  return (
    <div className="space-y-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3">
      <div className="flex items-center gap-2">
        <TriggerIcon
          className="size-3.5 text-[var(--text-tertiary)]"
          aria-hidden="true"
        />
        <select
          value={rule.trigger}
          onChange={(e) =>
            onChange({ trigger: e.target.value as Rule["trigger"] })
          }
          className="h-8 min-h-[32px] flex-1 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
          aria-label="Trigger"
        >
          <option value="enter">When vehicle enters</option>
          <option value="exit">When vehicle exits</option>
          <option value="dwell-exceeded">When dwell exceeded</option>
        </select>
      </div>
      <div className="flex items-center gap-2">
        <ActionIcon
          className="size-3.5 text-[var(--text-tertiary)]"
          aria-hidden="true"
        />
        <select
          value={rule.action}
          onChange={(e) => onChange({ action: e.target.value as Rule["action"] })}
          className="h-8 min-h-[32px] flex-1 rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)]"
          aria-label="Action"
        >
          <option value="notify-dispatcher">Notify dispatcher</option>
          <option value="alert-driver">Alert driver in-app</option>
          <option value="log-only">Log only</option>
          <option value="require-approval">Require approval</option>
        </select>
      </div>
      <input
        type="text"
        value={rule.note ?? ""}
        onChange={(e) => onChange({ note: e.target.value })}
        placeholder="Optional note"
        className="h-8 w-full rounded-md border border-[var(--border-default)] bg-[var(--bg-surface)] px-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)]"
      />
      <button
        type="button"
        onClick={onDelete}
        className="flex h-8 min-h-[32px] w-full items-center justify-center gap-1 rounded-md text-xs text-[var(--text-tertiary)] hover:text-[var(--status-failed-text)]"
      >
        <Trash2 className="size-3" aria-hidden="true" />
        Remove rule
      </button>
    </div>
  );
}
