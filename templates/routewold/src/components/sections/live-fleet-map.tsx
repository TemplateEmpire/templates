"use client";

import { useRef } from "react";
import { motion } from "motion/react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { Truck, Package, Zap, Activity } from "lucide-react";
import { useCountUp } from "@/hooks/use-count-up";
import {
  fadeUp,
  stagger,
  staticVariants,
  useMotionSafe,
  VIEWPORT,
} from "@/lib/motion";

/*
 * Live Fleet Map — Marketing showcase §03.5 (the kit's marquee moment).
 *
 * Stylised abstract world silhouette with six route arcs that draw in
 * on scroll-into-view (GSAP stroke-dashoffset), pulsing destination
 * pins, four floating telemetry cards, a right-rail dispatch feed,
 * and a four-cell live-counter strip below.
 *
 * Animation:
 *   · Routes draw sequentially via stroke-dasharray (1.6s each, 0.18s stagger)
 *   · Destination pins pop in after each route lands (back.out)
 *   · Telemetry cards fade-up via motion/react stagger
 *   · Dispatch feed CSS-marquees vertically (paused on hover)
 *   · Counters useCountUp on viewport entry
 *   · Everything gated on useMotionSafe → static under reduced motion
 *
 * DEMO_CONTENT — origin/destination labels, telemetry vehicles,
 * dispatch events, and counter values are placeholders. Replace with
 * real fleet data before publishing.
 */

interface Route {
  id: string;
  /** Curved SVG path */
  d: string;
  origin: { x: number; y: number; label: string };
  dest: { x: number; y: number; label: string };
}

interface TelemetryCard {
  id: string;
  vehicle: string;
  driver: string;
  status: "Rolling" | "Loading" | "Stopped";
  speed: string;
  eta: string;
  /** Tailwind position classes */
  position: string;
}

interface DispatchEvent {
  id: string;
  time: string;
  unit: string;
  message: string;
  state: "ok" | "warn" | "info";
}

const ROUTES: Route[] = [
  {
    id: "r1",
    d: "M 180 280 Q 320 180, 470 220",
    origin: { x: 180, y: 280, label: "LA" },
    dest: { x: 470, y: 220, label: "NYC" },
  },
  {
    id: "r2",
    d: "M 470 220 Q 580 230, 700 200",
    origin: { x: 470, y: 220, label: "NYC" },
    dest: { x: 700, y: 200, label: "LON" },
  },
  {
    id: "r3",
    d: "M 700 200 Q 820 240, 940 230",
    origin: { x: 700, y: 200, label: "LON" },
    dest: { x: 940, y: 230, label: "SHA" },
  },
  {
    id: "r4",
    d: "M 700 200 Q 760 290, 760 380",
    origin: { x: 700, y: 200, label: "LON" },
    dest: { x: 760, y: 380, label: "JOH" },
  },
  {
    id: "r5",
    d: "M 940 230 Q 1000 360, 1000 460",
    origin: { x: 940, y: 230, label: "SHA" },
    dest: { x: 1000, y: 460, label: "SYD" },
  },
  {
    id: "r6",
    d: "M 180 280 Q 280 360, 360 470",
    origin: { x: 180, y: 280, label: "LA" },
    dest: { x: 360, y: 470, label: "SAO" },
  },
];

const TELEMETRY: TelemetryCard[] = [
  {
    id: "t1",
    vehicle: "FT-2814",
    driver: "Jamal R.",
    status: "Rolling",
    speed: "62 mph",
    eta: "00:42",
    position: "left-2 top-12 sm:left-6 sm:top-8",
  },
  {
    id: "t2",
    vehicle: "FT-1167",
    driver: "Priya M.",
    status: "Loading",
    speed: "-",
    eta: "Dock 4",
    position: "right-2 top-12 sm:right-6 sm:top-12",
  },
  {
    id: "t3",
    vehicle: "FT-4023",
    driver: "Sven L.",
    status: "Rolling",
    speed: "48 mph",
    eta: "01:18",
    position: "left-2 bottom-20 sm:left-8 sm:bottom-24",
  },
  {
    id: "t4",
    vehicle: "FT-3309",
    driver: "Maya K.",
    status: "Stopped",
    speed: "0 mph",
    eta: "Hold",
    position: "right-2 bottom-24 sm:right-8 sm:bottom-32",
  },
];

const DISPATCH: DispatchEvent[] = [
  {
    id: "d1",
    time: "14:02",
    unit: "FT-2814",
    message: "Route accepted · LA → NYC",
    state: "ok",
  },
  {
    id: "d2",
    time: "14:01",
    unit: "FT-3309",
    message: "Stop detected · 12 min over",
    state: "warn",
  },
  {
    id: "d3",
    time: "14:00",
    unit: "FT-1167",
    message: "Loading complete · Dock 4",
    state: "info",
  },
  {
    id: "d4",
    time: "13:58",
    unit: "FT-4023",
    message: "Geofence entry · Berlin DC",
    state: "info",
  },
  {
    id: "d5",
    time: "13:55",
    unit: "FT-7745",
    message: "Delivery confirmed · POD signed",
    state: "ok",
  },
  {
    id: "d6",
    time: "13:53",
    unit: "FT-9012",
    message: "Speed alert · 78 mph in 65 zone",
    state: "warn",
  },
];

interface CounterCfg {
  label: string;
  end: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
}

const COUNTERS: CounterCfg[] = [
  { label: "Vehicles tracked", end: 42318 },
  { label: "Miles dispatched today", end: 1247000 },
  { label: "On-time delivery", end: 97.2, decimals: 1, suffix: "%" },
  { label: "Avg fuel savings", end: 23, suffix: "%" },
];

/* Stylised continental silhouettes — abstract blobs, not a real geographic
   projection. No mapping data licensing concerns. */
const CONTINENTS = [
  // North America
  "M 130 230 L 220 200 L 280 220 L 290 290 L 240 340 L 170 330 L 130 290 Z",
  // South America
  "M 280 380 L 340 360 L 380 420 L 360 510 L 320 540 L 290 480 Z",
  // Europe
  "M 580 200 L 700 180 L 740 230 L 700 270 L 620 270 Z",
  // Africa
  "M 640 290 L 760 270 L 790 360 L 760 450 L 700 470 L 660 410 Z",
  // Asia
  "M 740 200 L 920 180 L 990 230 L 970 290 L 880 320 L 780 290 Z",
  // Australia
  "M 920 420 L 1010 410 L 1040 460 L 1010 500 L 950 490 Z",
];

function StateDot({ state }: { state: DispatchEvent["state"] }) {
  const color =
    state === "ok"
      ? "bg-[var(--accent)]"
      : state === "warn"
        ? "bg-[var(--status-warning,#f59e0b)]"
        : "bg-[var(--text-tertiary)]";
  return <span className={`size-1.5 shrink-0 rounded-full ${color}`} />;
}

function CounterCell({ cfg, index }: { cfg: CounterCfg; index: number }) {
  const { ref, formattedValue } = useCountUp({
    end: cfg.end,
    duration: 1400 + index * 200,
    decimals: cfg.decimals ?? 0,
    suffix: cfg.suffix ?? "",
    prefix: cfg.prefix ?? "",
  });
  return (
    <div className="border-r border-[var(--border-subtle)] px-5 py-7 last:border-r-0 sm:px-7">
      <p className="mb-3 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-tertiary)]">
        {cfg.label}
      </p>
      <p
        ref={ref}
        className="font-bold leading-none tracking-[-0.02em] text-[var(--text-primary)]"
        style={{ fontSize: "var(--fs-2xl)", fontFamily: "var(--font-display)" }}
      >
        {formattedValue}
      </p>
    </div>
  );
}

export function LiveFleetMap() {
  const sectionRef = useRef<HTMLElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const safe = useMotionSafe();
  const headVars = safe ? fadeUp : staticVariants;
  const containerVars = safe ? stagger(0.1) : staticVariants;
  const cardVars = safe ? fadeUp : staticVariants;

  useGSAP(
    () => {
      if (!safe || !svgRef.current) return;

      const arcs = svgRef.current.querySelectorAll<SVGPathElement>(".route-arc");
      arcs.forEach((arc, i) => {
        const length = arc.getTotalLength ? arc.getTotalLength() : 1000;
        gsap.set(arc, {
          strokeDasharray: length,
          strokeDashoffset: length,
          opacity: 1,
        });
        gsap.to(arc, {
          strokeDashoffset: 0,
          duration: 1.6,
          delay: i * 0.22,
          ease: "power2.out",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
            once: true,
          },
        });
      });

      const destPins = svgRef.current.querySelectorAll<SVGCircleElement>(
        ".pin-dest",
      );
      destPins.forEach((pin, i) => {
        gsap.from(pin, {
          scale: 0,
          opacity: 0,
          duration: 0.45,
          delay: 1.4 + i * 0.22,
          ease: "back.out(2)",
          transformOrigin: "center",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
            once: true,
          },
        });
      });
    },
    { scope: sectionRef, dependencies: [safe] },
  );

  return (
    <section
      ref={sectionRef}
      id="live-fleet-map"
      aria-labelledby="lfm-heading"
      className="cv-auto relative overflow-hidden bg-[var(--bg-base)] px-4 py-24 sm:px-6 lg:px-8 md:py-32"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <motion.div
          className="mx-auto mb-12 max-w-2xl text-center"
          variants={headVars}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
        >
          <p className="mb-3 font-mono text-xs uppercase tracking-[0.12em] text-[var(--accent-text)]">
            Live · global view
          </p>
          <h2
            id="lfm-heading"
            className="mb-4 font-bold leading-[1.05] tracking-[-0.025em] text-[var(--text-primary)]"
            style={{ fontSize: "var(--fs-4xl)", fontFamily: "var(--font-display)" }}
          >
            Every truck. Every dock. Every mile,{" "}
            <em className="not-italic text-[var(--accent-text)]">in one view</em>.
          </h2>
          <p
            className="text-[var(--text-secondary)] text-pretty"
            style={{ fontSize: "var(--fs-lg)" }}
          >
            Telematics, dispatch, and warehouse signals stitched into a single
            global console. No tab-switching. No CSV exports.
          </p>
        </motion.div>

        {/* Map + dispatch feed */}
        <div className="grid gap-6 lg:grid-cols-[1fr_300px]">
          {/* Map panel */}
          <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]">
            {/* Telemetry banner */}
            <div className="absolute left-4 top-4 z-20 flex items-center gap-2 rounded-md border border-[var(--border-default)] bg-[var(--bg-elevated)]/90 px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-tertiary)] backdrop-blur">
              <span className="size-1.5 animate-pulse rounded-full bg-[var(--accent)]" />
              telemetry · sample data
            </div>

            {/* Subtle radial accent glow */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
              style={{
                background:
                  "radial-gradient(circle at 50% 45%, var(--accent-subtle), transparent 65%)",
              }}
            />

            {/* The map SVG */}
            <svg
              ref={svgRef}
              viewBox="0 0 1200 600"
              preserveAspectRatio="xMidYMid meet"
              className="absolute inset-0 size-full"
              role="img"
              aria-label="World map showing six active fleet routes"
            >
              {/* Continental silhouettes — decorative */}
              <g aria-hidden="true">
                {CONTINENTS.map((d, i) => (
                  <path
                    key={i}
                    d={d}
                    fill="var(--border-subtle)"
                    opacity={0.35}
                  />
                ))}
              </g>

              {/* Route arcs */}
              <g>
                {ROUTES.map((r) => (
                  <g key={r.id}>
                    {/* Outer glow */}
                    <path
                      className="route-arc-glow"
                      d={r.d}
                      stroke="var(--accent)"
                      strokeWidth={6}
                      fill="none"
                      opacity={0.1}
                      strokeLinecap="round"
                    />
                    {/* Main route arc — animates draw */}
                    <path
                      className="route-arc"
                      d={r.d}
                      stroke="var(--accent)"
                      strokeWidth={1.75}
                      fill="none"
                      strokeLinecap="round"
                    />
                  </g>
                ))}
              </g>

              {/* Origin + destination pins */}
              <g>
                {ROUTES.map((r) => (
                  <g key={`pin-${r.id}`}>
                    <circle
                      cx={r.origin.x}
                      cy={r.origin.y}
                      r={4}
                      fill="var(--accent)"
                      opacity={0.9}
                    />
                    <circle
                      className="pin-dest"
                      cx={r.dest.x}
                      cy={r.dest.y}
                      r={5}
                      fill="var(--accent)"
                    />
                    <circle
                      className="pin-dest-pulse"
                      cx={r.dest.x}
                      cy={r.dest.y}
                      r={5}
                      fill="none"
                      stroke="var(--accent)"
                      strokeWidth={1}
                      opacity={0.4}
                    >
                      <animate
                        attributeName="r"
                        from="5"
                        to="14"
                        dur="2s"
                        repeatCount="indefinite"
                      />
                      <animate
                        attributeName="opacity"
                        from="0.5"
                        to="0"
                        dur="2s"
                        repeatCount="indefinite"
                      />
                    </circle>
                    {/* Origin city label */}
                    <text
                      x={r.origin.x}
                      y={r.origin.y - 10}
                      textAnchor="middle"
                      className="fill-[var(--text-tertiary)] font-mono"
                      fontSize="11"
                    >
                      {r.origin.label}
                    </text>
                    <text
                      x={r.dest.x}
                      y={r.dest.y - 10}
                      textAnchor="middle"
                      className="fill-[var(--text-secondary)] font-mono"
                      fontSize="11"
                    >
                      {r.dest.label}
                    </text>
                  </g>
                ))}
              </g>
            </svg>

            {/* Floating telemetry cards (over the map) */}
            <motion.div
              className="absolute inset-0 pointer-events-none"
              variants={containerVars}
              initial="hidden"
              whileInView="visible"
              viewport={VIEWPORT}
            >
              {TELEMETRY.map((t) => (
                <motion.div
                  key={t.id}
                  variants={cardVars}
                  className={`absolute pointer-events-auto rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)]/95 p-3 font-mono text-[10.5px] backdrop-blur-md shadow-[0_4px_24px_rgba(0,0,0,0.18)] ${t.position}`}
                  style={{ minWidth: 140 }}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="font-semibold text-[var(--text-primary)]">
                      {t.vehicle}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[9px] uppercase tracking-[0.06em] ${
                        t.status === "Rolling"
                          ? "bg-[var(--accent-subtle)] text-[var(--accent-text)]"
                          : t.status === "Loading"
                            ? "bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                            : "bg-[color-mix(in_oklab,var(--status-warning,#f59e0b)_15%,transparent)] text-[var(--status-warning,#f59e0b)]"
                      }`}
                    >
                      {t.status}
                    </span>
                  </div>
                  <p className="text-[var(--text-tertiary)]">{t.driver}</p>
                  <div className="mt-1.5 flex items-center justify-between text-[var(--text-secondary)]">
                    <span>{t.speed}</span>
                    <span className="text-[var(--accent-text)]">{t.eta}</span>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </div>

          {/* Right rail — dispatch feed */}
          <aside
            aria-label="Dispatch event feed"
            className="flex flex-col rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--text-tertiary)]">
                Dispatch · live
              </span>
              <Activity className="size-3.5 text-[var(--accent-text)]" aria-hidden="true" />
            </div>
            <ul className="flex-1 divide-y divide-[var(--border-subtle)]">
              {DISPATCH.map((d) => (
                <li
                  key={d.id}
                  className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-[var(--bg-elevated)]"
                >
                  <StateDot state={d.state} />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-[var(--text-tertiary)]">
                      <span>{d.unit}</span>
                      <span>{d.time}</span>
                    </div>
                    <p className="mt-0.5 truncate text-xs text-[var(--text-secondary)]">
                      {d.message}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </aside>
        </div>

        {/* Live counter strip */}
        <div className="mt-8 grid grid-cols-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] sm:grid-cols-4">
          {COUNTERS.map((c, i) => (
            <CounterCell key={c.label} cfg={c} index={i} />
          ))}
        </div>

        {/* Capability strip */}
        <motion.div
          variants={headVars}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
          className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-3 font-mono text-xs uppercase tracking-[0.08em] text-[var(--text-tertiary)]"
        >
          <span className="inline-flex items-center gap-2">
            <Truck className="size-3.5 text-[var(--accent-text)]" aria-hidden="true" />
            ELD import
          </span>
          <span className="inline-flex items-center gap-2">
            <Package className="size-3.5 text-[var(--accent-text)]" aria-hidden="true" />
            EDI 214 / 990 / 204
          </span>
          <span className="inline-flex items-center gap-2">
            <Zap className="size-3.5 text-[var(--accent-text)]" aria-hidden="true" />
            Sub-second updates
          </span>
        </motion.div>
      </div>
    </section>
  );
}
