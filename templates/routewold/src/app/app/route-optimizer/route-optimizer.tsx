"use client";

import { useMemo, useState } from "react";
import {
  Sparkles,
  Clock,
  Fuel,
  Leaf,
  Route as RouteIcon,
  TrendingDown,
  Play,
  RotateCcw,
  ArrowRight,
} from "lucide-react";
import type { Driver, Route, Vehicle } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";

/*
 * Route Optimizer.
 *
 * Before/after visual for a selected route. The "before" path is a naïve stop
 * order (the "spaghetti" shape the research calls out); the "after" path is the
 * actual optimised `stops` order from the Route record. Toggling re-runs the SVG
 * line animation so a developer viewing the page without hovering still sees the
 * effect.
 *
 * Savings are computed deterministically from the route's own distance +
 * duration — not randomised — so every render shows the same numbers. Developers
 * wiring to real optimisation engines (Routific, OR-Tools, OptimoRoute) replace
 * the compute step.
 */

type Mode = "before" | "after";

// Deterministic pseudo-random "unoptimised" ordering from a route id —
// stable per route, no randomness at render time.
function scramble<T>(items: readonly T[], seed: string): T[] {
  const arr = [...items];
  let h = 0;
  for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  for (let i = arr.length - 1; i > 0; i--) {
    h = (h * 9301 + 49297) & 0x7fffffff;
    const j = h % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Nudge base (x, y) points into an irregular "shape" keyed off address
// characters — keeps positions stable without pulling in real lat/lng.
function positionFor(address: string, index: number, count: number) {
  let h = 0;
  for (let i = 0; i < address.length; i++) h = (h * 17 + address.charCodeAt(i)) | 0;
  const cx = 140 + ((h * 7) & 0x7f);
  const cy = 80 + ((h * 11) & 0x5f);
  const ring = (index / count) * Math.PI * 2;
  const r = 70 + ((h * 3) & 0x2f);
  return {
    x: cx + Math.cos(ring) * r,
    y: cy + Math.sin(ring) * r * 0.6,
  };
}

interface RouteOptimizerProps {
  routes: readonly Route[];
  drivers: readonly Driver[];
  vehicles: readonly Vehicle[];
}

export function RouteOptimizer({
  routes,
  drivers,
  vehicles,
}: RouteOptimizerProps) {
  const [selectedId, setSelectedId] = useState(routes[0]?.id ?? "");
  const [mode, setMode] = useState<Mode>("before");
  const [animKey, setAnimKey] = useState(0);

  const route = routes.find((r) => r.id === selectedId) ?? routes[0];
  const driver = drivers.find((d) => d.id === route.driverId);
  const vehicle = vehicles.find((v) => v.id === route.vehicleId);

  const optimised = route.stops;
  const unoptimised = useMemo(() => scramble(route.stops, route.id), [route]);
  const stops = mode === "before" ? unoptimised : optimised;

  // Naïve ordering adds ~35% distance + 28% duration (illustrative).
  const savedKm = useMemo(
    () => +(route.totalDistanceKm * 0.35).toFixed(1),
    [route.totalDistanceKm],
  );
  const savedMin = useMemo(
    () => Math.round(route.estimatedDurationMin * 0.28),
    [route.estimatedDurationMin],
  );
  const savedFuelL = useMemo(() => +(savedKm * 0.18).toFixed(1), [savedKm]);
  const savedCO2Kg = useMemo(() => +(savedKm * 0.42).toFixed(1), [savedKm]);

  const path = useMemo(() => {
    if (!stops.length) return "";
    return stops
      .map((stop, i) => {
        const p = positionFor(stop.address, i, stops.length);
        return `${i === 0 ? "M" : "L"} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`;
      })
      .join(" ");
  }, [stops]);

  const run = (next: Mode) => {
    setMode(next);
    setAnimKey((k) => k + 1);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <Sparkles
              className="size-4 text-[var(--accent-text)]"
              aria-hidden="true"
            />
            <span className="text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
              Optimisation
            </span>
          </div>
          <h1
            className="font-bold text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-2xl)" }}
          >
            Route Optimiser
          </h1>
          <p className="mt-0.5 text-sm text-[var(--text-tertiary)]">
            Compare an untuned stop sequence against the optimised route. See the minutes, miles, and fuel you get back.
          </p>
        </div>
        <select
          value={selectedId}
          onChange={(e) => {
            setSelectedId(e.target.value);
            setMode("before");
            setAnimKey((k) => k + 1);
          }}
          className="h-10 rounded-lg border border-[var(--border-default)] bg-[var(--bg-surface)] px-3 text-sm text-[var(--text-primary)]"
          aria-label="Select route"
        >
          {routes.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-[1fr_300px]">
        {/* Map canvas */}
        <div className="space-y-3">
          <div className="relative overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {/* Mode toggle overlay — aria-pressed group, not partial tabs
                pattern (no tabpanel sits below). SC 4.1.2. */}
            <div
              className="absolute left-3 top-3 z-10 flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)]/80 p-0.5 backdrop-blur"
              role="group"
              aria-label="Route view"
            >
              <button
                type="button"
                aria-pressed={mode === "before"}
                onClick={() => run("before")}
                className={`flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium ${
                  mode === "before"
                    ? "bg-[var(--status-failed-bg)] text-[var(--status-failed-text)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                <RotateCcw className="size-3" aria-hidden="true" />
                Before
              </button>
              <button
                type="button"
                aria-pressed={mode === "after"}
                onClick={() => run("after")}
                className={`flex h-8 items-center gap-1.5 rounded-md px-3 text-xs font-medium ${
                  mode === "after"
                    ? "bg-[var(--accent-subtle)] text-[var(--accent-text)]"
                    : "text-[var(--text-secondary)]"
                }`}
              >
                <Sparkles className="size-3" aria-hidden="true" />
                Optimised
              </button>
            </div>

            {/* SVG is a visual redundancy of the adjacent <ol> stop sequence,
                which is the keyboard-navigable source of truth. SC 2.1.1. */}
            <svg
              viewBox="0 0 400 260"
              className="block h-[400px] w-full"
              aria-hidden="true"
              role="presentation"
            >
              <pattern
                id="ropt-grid"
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
              <rect width="400" height="260" fill="url(#ropt-grid)" />

              {/* Animated route line */}
              <path
                key={animKey}
                d={path}
                fill="none"
                stroke={
                  mode === "before"
                    ? "var(--status-failed-text)"
                    : "var(--accent)"
                }
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="2000"
                strokeDashoffset="2000"
                style={{
                  animation: "ropt-draw 1.2s ease-out forwards",
                }}
              />

              {/* Stop markers */}
              {stops.map((stop, i) => {
                const p = positionFor(stop.address, i, stops.length);
                const isFirst = i === 0;
                const isLast = i === stops.length - 1;
                return (
                  <g key={stop.order} transform={`translate(${p.x}, ${p.y})`}>
                    <circle
                      r="9"
                      fill="var(--bg-deep)"
                      stroke={
                        isFirst || isLast
                          ? "var(--accent)"
                          : mode === "before"
                            ? "var(--status-failed-text)"
                            : "var(--accent-text)"
                      }
                      strokeWidth="2"
                    />
                    <text
                      textAnchor="middle"
                      dominantBaseline="central"
                      fontSize="9"
                      fontFamily="system-ui"
                      fontWeight="600"
                      fill="var(--text-primary)"
                    >
                      {i + 1}
                    </text>
                  </g>
                );
              })}

              <style>{`
                @keyframes ropt-draw {
                  to { stroke-dashoffset: 0; }
                }
                /* WCAG 2.2 SC 2.3.3: one-shot draw would still replay on
                   every route/mode toggle for reduced-motion users. */
                @media (prefers-reduced-motion: reduce) {
                  path { animation: none !important; stroke-dashoffset: 0 !important; }
                }
              `}</style>
            </svg>

            {/* Metrics strip under map */}
            <div className="grid grid-cols-3 border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
              <Stat
                label="Distance"
                value={
                  mode === "before"
                    ? `${(route.totalDistanceKm + savedKm).toFixed(1)} km`
                    : `${route.totalDistanceKm.toFixed(1)} km`
                }
                warn={mode === "before"}
              />
              <Stat
                label="Drive time"
                value={`${
                  mode === "before"
                    ? route.estimatedDurationMin + savedMin
                    : route.estimatedDurationMin
                } min`}
                warn={mode === "before"}
              />
              <Stat
                label="Stops"
                value={`${stops.length}`}
              />
            </div>
          </div>

          {/* Stop sequence list */}
          <section
            className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4"
            aria-labelledby="sequence-heading"
          >
            <h2
              id="sequence-heading"
              className="mb-3 flex items-center justify-between text-sm font-semibold text-[var(--text-primary)]"
            >
              <span className="flex items-center gap-2">
                <RouteIcon className="size-4" aria-hidden="true" />
                Stop sequence · {mode === "before" ? "untuned" : "optimised"}
              </span>
              <Badge
                variant={mode === "before" ? "destructive" : "blue"}
                className="text-[10px]"
              >
                {mode === "before" ? "spaghetti" : "sequential"}
              </Badge>
            </h2>
            <ol className="space-y-1">
              {stops.map((stop, i) => (
                <li
                  key={`${stop.order}-${i}`}
                  className="flex items-center gap-3 rounded-md px-2 py-1.5 text-sm hover:bg-[var(--bg-base)]"
                >
                  <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-[var(--bg-base)] font-mono text-[10px] text-[var(--text-primary)]">
                    {i + 1}
                  </span>
                  <span className="flex-1 text-[var(--text-primary)] truncate">
                    {stop.address}
                  </span>
                  <span className="font-mono text-xs text-[var(--text-tertiary)]">
                    {stop.eta}
                  </span>
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Savings column */}
        <aside className="space-y-4">
          <section
            className="rounded-xl border border-[var(--accent)]/30 bg-[var(--accent-subtle)] p-5"
            aria-labelledby="gains-heading"
          >
            <h2
              id="gains-heading"
              className="flex items-center gap-2 text-xs uppercase tracking-wider text-[var(--accent-text)]"
            >
              <TrendingDown className="size-3.5" aria-hidden="true" />
              What you get back
            </h2>
            <p
              className="mt-2 font-bold text-[var(--text-primary)]"
              style={{ fontSize: "var(--fs-2xl)" }}
            >
              −{savedMin} min
            </p>
            <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
              per route, per day
            </p>

            <dl className="mt-5 space-y-3 border-t border-[var(--accent)]/20 pt-4 text-sm">
              <Gain
                icon={<Clock className="size-3.5" aria-hidden="true" />}
                label="Drive time"
                value={`−${savedMin} min`}
              />
              <Gain
                icon={<RouteIcon className="size-3.5" aria-hidden="true" />}
                label="Distance"
                value={`−${savedKm} km`}
              />
              <Gain
                icon={<Fuel className="size-3.5" aria-hidden="true" />}
                label="Fuel"
                value={`−${savedFuelL} L`}
              />
              <Gain
                icon={<Leaf className="size-3.5" aria-hidden="true" />}
                label="CO₂"
                value={`−${savedCO2Kg} kg`}
              />
            </dl>
          </section>

          {/* Context card */}
          <section className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <p className="mb-3 text-xs uppercase tracking-wider text-[var(--text-tertiary)]">
              Route
            </p>
            <dl className="space-y-2 text-sm">
              <Row label="Name" value={route.name} />
              <Row label="Driver" value={driver?.name ?? "-"} />
              <Row label="Vehicle" value={vehicle?.identifier ?? "-"} mono />
              <Row label="Start" value={formatTime(route.startTime)} />
              <Row
                label="Status"
                value={
                  <Badge
                    variant={
                      route.status === "active"
                        ? "blue"
                        : route.status === "completed"
                          ? "default"
                          : "warning"
                    }
                    className="text-[10px]"
                  >
                    {route.status}
                  </Badge>
                }
              />
            </dl>
            <button
              type="button"
              onClick={() => run(mode === "before" ? "after" : "before")}
              className="mt-5 flex h-11 w-full items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] text-sm font-semibold text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]"
            >
              <Play className="size-3.5" aria-hidden="true" />
              Replay animation
              <ArrowRight className="size-3.5" aria-hidden="true" />
            </button>
          </section>
        </aside>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  warn,
}: {
  label: string;
  value: string;
  warn?: boolean;
}) {
  return (
    <div className="p-4 text-center">
      <p className="text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">
        {label}
      </p>
      <p
        className={`mt-1 font-semibold ${warn ? "text-[var(--status-failed-text)]" : "text-[var(--text-primary)]"}`}
        style={{ fontSize: "var(--fs-lg)" }}
      >
        {value}
      </p>
    </div>
  );
}

function Gain({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <dt className="flex items-center gap-1.5 text-[var(--text-secondary)]">
        <span className="text-[var(--accent-text)]">{icon}</span>
        {label}
      </dt>
      <dd className="font-mono font-semibold text-[var(--text-primary)]">
        {value}
      </dd>
    </div>
  );
}

function Row({
  label,
  value,
  mono,
}: {
  label: string;
  value: React.ReactNode;
  mono?: boolean;
}) {
  return (
    <div className="flex items-start justify-between gap-3">
      <dt className="text-xs text-[var(--text-tertiary)]">{label}</dt>
      <dd
        className={`text-right ${mono ? "font-mono text-xs text-[var(--text-primary)]" : "text-[var(--text-primary)]"}`}
      >
        {value}
      </dd>
    </div>
  );
}

function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "UTC",
  });
}
