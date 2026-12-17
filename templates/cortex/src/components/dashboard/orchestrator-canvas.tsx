"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "@/lib/gsap";
import {
  Activity,
  CheckCircle2,
  Clock,
  Cpu,
  ShieldCheck,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { AIDisclosure } from "@/components/ui/ai-disclosure";

/* DEMO_CONTENT — agent labels, trace messages, token counts and stat
   values are placeholder. Replace with real orchestrator telemetry. */

/*
 * Orchestrator Canvas — shared composition used by:
 *   - Marketing showcase   (AgentOrchestratorLive section)
 *   - Dashboard workflow   (/dashboard/workflow/ page)
 *
 * Composition:
 *   · Curved-edge DAG (10 nodes) with active-node cycling
 *   · Trace rail with 10 events + token counts
 *   · Stat tiles (active agents / tokens / runs / success)
 *   · Approval gate banner (Approve/Decline state)
 *   · Token meter
 *
 * Animation:
 *   · Edge paths draw via GSAP stroke-dashoffset on enter (scroll-triggered)
 *   · Nodes scale-in with stagger
 *   · Active node cycles through the trace sequence on a 2.4s loop
 *   · GSAP gated on prefers-reduced-motion
 */

export interface DagNode {
  id: string;
  label: string;
  type: "orchestrator" | "agent" | "tool" | "output";
  x: number;
  y: number;
}

export interface DagEdge {
  from: string;
  to: string;
}

export interface TraceEvent {
  id: string;
  time: string;
  agent: string;
  message: string;
  state: "ok" | "running" | "info" | "warn";
  tokens?: number;
}

const DEFAULT_NODES: DagNode[] = [
  { id: "orch", label: "Orchestrator", type: "orchestrator", x: 245, y: 20 },
  { id: "plan", label: "Planner Agent", type: "agent", x: 245, y: 130 },
  { id: "rsr", label: "Research Agent", type: "agent", x: 85, y: 250 },
  { id: "ana", label: "Analyst Agent", type: "agent", x: 245, y: 250 },
  { id: "wri", label: "Writer Agent", type: "agent", x: 405, y: 250 },
  { id: "search", label: "web_search", type: "tool", x: 5, y: 370 },
  { id: "vec", label: "vector_query", type: "tool", x: 165, y: 370 },
  { id: "calc", label: "calculator", type: "tool", x: 325, y: 370 },
  { id: "fmt", label: "formatter", type: "tool", x: 485, y: 370 },
  { id: "out", label: "Final Output", type: "output", x: 245, y: 480 },
];

const DEFAULT_EDGES: DagEdge[] = [
  { from: "orch", to: "plan" },
  { from: "plan", to: "rsr" },
  { from: "plan", to: "ana" },
  { from: "plan", to: "wri" },
  { from: "rsr", to: "search" },
  { from: "rsr", to: "vec" },
  { from: "ana", to: "calc" },
  { from: "wri", to: "fmt" },
  { from: "rsr", to: "out" },
  { from: "ana", to: "out" },
  { from: "wri", to: "out" },
];

const DEFAULT_TRACE: TraceEvent[] = [
  { id: "t1", time: "0.00s", agent: "Orchestrator", message: "Run started · prompt accepted", state: "ok" },
  { id: "t2", time: "0.12s", agent: "Planner", message: "Decomposed task into 3 sub-goals", state: "ok", tokens: 412 },
  { id: "t3", time: "0.34s", agent: "Research", message: "web_search · 4 sources retrieved", state: "running", tokens: 891 },
  { id: "t4", time: "0.48s", agent: "Research", message: "vector_query · 12 chunks fetched", state: "ok", tokens: 304 },
  { id: "t5", time: "0.71s", agent: "Analyst", message: "calculator · ROI = 2.4x", state: "ok", tokens: 156 },
  { id: "t6", time: "0.93s", agent: "Writer", message: "Drafting · paragraphs 1-3", state: "running", tokens: 1240 },
  { id: "t7", time: "1.18s", agent: "Approval", message: "Gate · awaiting human review", state: "warn" },
  { id: "t8", time: "1.34s", agent: "Approval", message: "Approved · resuming", state: "ok" },
  { id: "t9", time: "1.51s", agent: "Writer", message: "formatter · Markdown output ready", state: "ok", tokens: 580 },
  { id: "t10", time: "1.62s", agent: "Output", message: "Run complete · 3,583 tokens · 1.62s", state: "ok" },
];

export interface StatTile {
  id: string;
  label: string;
  value: string;
  /** Any Lucide-style icon — accepts className, aria-hidden, etc. */
  icon: LucideIcon;
}

const DEFAULT_STATS: StatTile[] = [
  { id: "agents", label: "Active agents", value: "12", icon: Activity },
  { id: "tokens", label: "Tokens / min", value: "48.2k", icon: Cpu },
  { id: "runs", label: "Runs / min", value: "324", icon: Zap },
  { id: "success", label: "Success rate", value: "99.2%", icon: CheckCircle2 },
];

const NODE_W = 130;
const NODE_H = 44;
const SVG_W = 620;
const SVG_H = 540;
const CYCLE_DEFAULT = ["orch", "plan", "rsr", "ana", "wri", "out"];

function getCenter(n: DagNode) {
  return { cx: n.x + NODE_W / 2, cy: n.y + NODE_H / 2 };
}

const TYPE_STYLE: Record<
  DagNode["type"],
  { fill: string; stroke: string }
> = {
  orchestrator: {
    fill: "color-mix(in oklab, var(--accent) 18%, var(--bg-elevated))",
    stroke: "var(--accent)",
  },
  agent: {
    fill: "var(--bg-elevated)",
    stroke: "var(--border-default)",
  },
  tool: {
    fill: "color-mix(in oklab, var(--text-tertiary) 8%, var(--bg-surface))",
    stroke: "var(--border-subtle)",
  },
  output: {
    fill: "color-mix(in oklab, var(--accent) 12%, var(--bg-elevated))",
    stroke: "var(--accent)",
  },
};

function StateDot({ state }: { state: TraceEvent["state"] }) {
  const cls =
    state === "ok"
      ? "bg-(--accent)"
      : state === "running"
        ? "bg-(--accent) animate-pulse motion-reduce:animate-none"
        : state === "warn"
          ? "bg-amber-400"
          : "bg-(--text-tertiary)";
  return <span className={`size-1.5 shrink-0 rounded-full ${cls}`} />;
}

export interface OrchestratorCanvasProps {
  /** Run identifier shown in the DAG-panel chrome. Defaults to "7c4e2a". */
  runId?: string;
  /** Run duration shown next to the run id. Defaults to "1.62s". */
  runDuration?: string;
  /** Override the default 10-node DAG. */
  nodes?: DagNode[];
  /** Override the default 11-edge graph. */
  edges?: DagEdge[];
  /** Override the default trace sequence (10 events). */
  trace?: TraceEvent[];
  /** Cycle of node ids to highlight on the active loop. */
  cycleIds?: string[];
  /** Interval (ms) for the active-node cycle. Defaults to 2400. */
  cycleIntervalMs?: number;
  /** Stat tiles shown below the DAG + trace grid. */
  stats?: readonly StatTile[];
  /** Hide the stat-tiles row. */
  hideStats?: boolean;
  /** Hide the approval-gate banner. */
  hideApprovalGate?: boolean;
  /** Hide the token meter. */
  hideTokenMeter?: boolean;
  /** Token-meter consumed value (default 3,583). */
  tokensConsumed?: number;
  /** Token-meter ceiling (default 8,000). */
  tokensBudget?: number;
}

export function OrchestratorCanvas({
  runId = "7c4e2a",
  runDuration = "1.62s",
  nodes = DEFAULT_NODES,
  edges = DEFAULT_EDGES,
  trace = DEFAULT_TRACE,
  cycleIds = CYCLE_DEFAULT,
  cycleIntervalMs = 2400,
  stats = DEFAULT_STATS,
  hideStats = false,
  hideApprovalGate = false,
  hideTokenMeter = false,
  tokensConsumed = 3583,
  tokensBudget = 8000,
}: OrchestratorCanvasProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [activeNodeId, setActiveNodeId] = useState<string>(cycleIds[0] ?? "orch");
  const [gateState, setGateState] = useState<"pending" | "approved" | "declined">("pending");

  /* Edge draw + node scale-in */
  useEffect(() => {
    if (!svgRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const svg = svgRef.current;
    const ctx = gsap.context(() => {
      const edgeEls = svg.querySelectorAll<SVGPathElement>("[data-edge]");
      edgeEls.forEach((edge, i) => {
        const length = edge.getTotalLength ? edge.getTotalLength() : 600;
        gsap.set(edge, {
          strokeDasharray: length,
          strokeDashoffset: length,
        });
        gsap.to(edge, {
          strokeDashoffset: 0,
          duration: 0.7,
          delay: 0.3 + i * 0.06,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: svg,
            start: "top 80%",
            once: true,
          },
        });
      });

      const nodeEls = svg.querySelectorAll<SVGGElement>("[data-node]");
      nodeEls.forEach((node, i) => {
        gsap.from(node, {
          scale: 0.7,
          opacity: 0,
          duration: 0.45,
          delay: 0.6 + i * 0.05,
          ease: "back.out(1.6)",
          transformOrigin: "center",
          scrollTrigger: {
            trigger: svg,
            start: "top 80%",
            once: true,
          },
        });
      });
    }, svg);
    return () => ctx.revert();
  }, []);

  /* Cycle the active node through the trace sequence on a loop */
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (cycleIds.length === 0) return;
    let i = 0;
    const interval = window.setInterval(() => {
      i = (i + 1) % cycleIds.length;
      setActiveNodeId(cycleIds[i]!);
    }, cycleIntervalMs);
    return () => window.clearInterval(interval);
  }, [cycleIds, cycleIntervalMs]);

  // Guard against tokensBudget = 0 or non-finite (e.g. NaN, Infinity from a
  // bad prop override). Without this the meter renders width="NaN%" which
  // some browsers silently drop and others render full-width.
  const tokenPercent =
    Number.isFinite(tokensBudget) && tokensBudget > 0
      ? Math.min(100, Math.max(0, (tokensConsumed / tokensBudget) * 100))
      : 0;

  return (
    <div className="flex flex-col gap-6">
      {/* Main grid: DAG + trace */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* DAG panel */}
        <div className="relative overflow-hidden rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-4 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-(--text-tertiary)">
              run · {runId} · {runDuration}
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-(--accent)/10 px-2 py-0.5 font-mono text-[10px] text-(--accent)">
              <Activity className="size-3" aria-hidden="true" />
              streaming
            </span>
          </div>
          <svg
            ref={svgRef}
            viewBox={`0 0 ${SVG_W} ${SVG_H}`}
            className="size-full"
            role="img"
            aria-label="Agent workflow DAG with orchestrator routing through planner, research, analyst, and writer agents"
          >
            {/* Edges */}
            <g>
              {edges.map((e, i) => {
                const a = nodes.find((n) => n.id === e.from);
                const b = nodes.find((n) => n.id === e.to);
                if (!a || !b) return null;
                const ac = getCenter(a);
                const bc = getCenter(b);
                const midX = (ac.cx + bc.cx) / 2;
                const midY = (ac.cy + bc.cy) / 2 - 12;
                const d = `M ${ac.cx} ${ac.cy + NODE_H / 2 - 2} Q ${midX} ${midY}, ${bc.cx} ${bc.cy - NODE_H / 2 + 2}`;
                return (
                  <path
                    key={i}
                    data-edge
                    d={d}
                    stroke="var(--border-default)"
                    strokeWidth={1.25}
                    fill="none"
                    opacity={0.7}
                  />
                );
              })}
            </g>

            {/* Nodes */}
            <g>
              {nodes.map((n) => {
                const style = TYPE_STYLE[n.type];
                const isActive = n.id === activeNodeId;
                return (
                  <g key={n.id} data-node transform={`translate(${n.x}, ${n.y})`}>
                    <rect
                      width={NODE_W}
                      height={NODE_H}
                      rx={8}
                      fill={style.fill}
                      stroke={isActive ? "var(--accent)" : style.stroke}
                      strokeWidth={isActive ? 1.75 : 1}
                      className="transition-all duration-300"
                    />
                    {isActive && (
                      <rect
                        width={NODE_W}
                        height={NODE_H}
                        rx={8}
                        fill="none"
                        stroke="var(--accent)"
                        strokeWidth={1}
                        opacity={0.5}
                        style={{
                          filter: "drop-shadow(0 0 8px var(--accent))",
                        }}
                      />
                    )}
                    <text
                      x={NODE_W / 2}
                      y={NODE_H / 2}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fontSize="11"
                      fontFamily="var(--font-mono, ui-monospace)"
                      className="fill-(--text-primary)"
                    >
                      {n.label}
                    </text>
                  </g>
                );
              })}
            </g>
          </svg>

          {/* Legend */}
          <div className="mt-3 flex flex-wrap items-center gap-3 border-t border-(--border-subtle) pt-3 font-mono text-[10px] uppercase tracking-[0.08em] text-(--text-tertiary)">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-(--accent)" />
              Orchestrator
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full border border-(--border-default) bg-(--bg-elevated)" />
              Agent
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full border border-(--border-subtle) bg-(--bg-surface)" />
              Tool
            </span>
          </div>
        </div>

        {/* Trace panel */}
        <aside
          aria-label="Live trace timeline"
          className="flex flex-col rounded-xl border border-(--border-subtle) bg-(--bg-surface)"
        >
          <div className="flex items-center justify-between border-b border-(--border-subtle) px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-(--text-tertiary)">
                Trace · {trace.length} events
              </span>
              <AIDisclosure variant="badge" />
            </div>
            <Clock className="size-3.5 text-(--accent)" aria-hidden="true" />
          </div>
          <ul className="flex-1 divide-y divide-(--border-subtle)">
            {trace.map((t) => (
              <li
                key={t.id}
                className="flex items-start gap-3 px-4 py-3 transition-colors hover:bg-(--bg-elevated)"
              >
                <StateDot state={t.state} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2 font-mono text-[10px] uppercase tracking-[0.06em] text-(--text-tertiary)">
                    <span>{t.agent}</span>
                    <span>{t.time}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-(--text-secondary)">
                    {t.message}
                  </p>
                  {t.tokens !== undefined && (
                    <p className="mt-1 font-mono text-[10px] text-(--text-tertiary)">
                      {t.tokens.toLocaleString("en-US")} tokens
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ul>
        </aside>
      </div>

      {/* Stat tiles */}
      {!hideStats && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {stats.map((s) => (
            <div
              key={s.id}
              className="rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-4"
            >
              <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-(--text-tertiary)">
                <s.icon className="size-3 text-(--accent)" aria-hidden="true" />
                {s.label}
              </div>
              <p
                className="font-bold tabular-nums text-(--text-primary)"
                style={{ fontSize: "var(--fs-2xl)" }}
              >
                {s.value}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Approval gate banner */}
      {!hideApprovalGate && (
        <div
          className="flex flex-col items-start gap-3 rounded-xl border border-amber-400/40 bg-amber-400/5 p-5 sm:flex-row sm:items-center sm:justify-between animate-fade-up"
          style={{ animationDelay: "200ms" }}
        >
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-amber-400/15 p-2">
              <ShieldCheck className="size-5 text-amber-400" aria-hidden="true" />
            </div>
            <div>
              <p className="text-sm font-semibold text-(--text-primary)">
                {gateState === "approved"
                  ? "Approval gate · approved"
                  : gateState === "declined"
                    ? "Approval gate · declined"
                    : "Approval gate · pending review"}
              </p>
              <p className="mt-0.5 text-xs text-(--text-secondary)">
                {gateState === "approved"
                  ? "Step 6/10 · approved, run resuming."
                  : gateState === "declined"
                    ? "Step 6/10 · run halted by reviewer."
                    : "Step 6/10 · waiting on a human-in-the-loop sign-off before resuming."}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setGateState("declined")}
              disabled={gateState !== "pending"}
              className="rounded-md border border-(--border-default) bg-(--bg-elevated) px-3 py-1.5 text-xs text-(--text-primary) transition-colors hover:bg-(--bg-surface) disabled:pointer-events-none disabled:opacity-40"
            >
              Decline
            </button>
            <button
              type="button"
              onClick={() => setGateState("approved")}
              disabled={gateState !== "pending"}
              className="rounded-md bg-(--accent) px-3 py-1.5 text-xs font-semibold text-(--bg-deep) transition-transform hover:scale-[1.02] disabled:pointer-events-none disabled:opacity-40"
            >
              Approve & resume
            </button>
          </div>
        </div>
      )}

      {/* Token meter */}
      {!hideTokenMeter && (
        <div
          className="rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-4 animate-fade-in"
          style={{ animationDelay: "300ms" }}
        >
          <div className="mb-2 flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.1em] text-(--text-tertiary)">
            <span>Tokens consumed · this run</span>
            <span className="text-(--accent)">
              {tokensConsumed.toLocaleString("en-US")} / {tokensBudget.toLocaleString("en-US")}
            </span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-(--bg-elevated)">
            <div
              className="h-full rounded-full bg-(--accent) origin-left animate-token-fill"
              style={{ width: `${tokenPercent.toFixed(1)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  );
}
