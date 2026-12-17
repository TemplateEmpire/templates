"use client";

import { useRef, useState, useCallback } from "react";
import { motion, useInView } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

const C = {
  elec:  "var(--scope-2)",
  gas:   "var(--scope-3)",
  diesel:"var(--energy-diesel)",
  renew: "var(--scope-1)",
  mfg:   "var(--energy-manufacturing)",
  off:   "var(--energy-offices)",
} as const;

const NODE_W = 128;
const NODE_H = 50;

interface FlowNode { id: string; label: string; x: number; y: number; color: string; amount: number; }
interface FlowPath { from: string; to: string; strokeWidth: number; color: string; tco2e: number; delay: number; }

const SOURCES: FlowNode[] = [
  { id: "elec",   label: "Grid Electricity", x: 20,  y: 55,  color: C.elec,   amount: 1420 },
  { id: "gas",    label: "Natural Gas",      x: 20,  y: 130, color: C.gas,    amount: 1840 },
  { id: "diesel", label: "Diesel",           x: 20,  y: 205, color: C.diesel, amount: 760  },
  { id: "renew",  label: "Renewables",       x: 20,  y: 280, color: C.renew,  amount: 120  },
];

const USES: FlowNode[] = [
  { id: "mfg",   label: "Manufacturing", x: 396, y: 58,  color: C.mfg,    amount: 2200 },
  { id: "off",   label: "Offices",       x: 396, y: 143, color: C.off,    amount: 890  },
  { id: "fleet", label: "Fleet",         x: 396, y: 228, color: C.diesel, amount: 760  },
  { id: "data",  label: "Data Centers",  x: 396, y: 313, color: C.elec,   amount: 290  },
];

const OUTPUTS: FlowNode[] = [
  { id: "s1", label: "Scope 1 Direct",       x: 772, y: 78,  color: "var(--scope-1)", amount: 2600  },
  { id: "s2", label: "Scope 2 Electricity",  x: 772, y: 183, color: "var(--scope-2)", amount: 1420  },
  { id: "s3", label: "Scope 3 Supply Chain", x: 772, y: 288, color: "var(--scope-3)", amount: 19010 },
];

const ALL_NODES = [...SOURCES, ...USES, ...OUTPUTS];

const PATHS: FlowPath[] = [
  { from: "elec",   to: "mfg",   strokeWidth: 16, color: C.elec,   tco2e: 840,  delay: 0.0 },
  { from: "elec",   to: "off",   strokeWidth: 8,  color: C.elec,   tco2e: 380,  delay: 0.08 },
  { from: "elec",   to: "data",  strokeWidth: 6,  color: C.elec,   tco2e: 200,  delay: 0.16 },
  { from: "gas",    to: "mfg",   strokeWidth: 20, color: C.gas,    tco2e: 1500, delay: 0.24 },
  { from: "gas",    to: "off",   strokeWidth: 8,  color: C.gas,    tco2e: 340,  delay: 0.32 },
  { from: "diesel", to: "fleet", strokeWidth: 14, color: C.diesel, tco2e: 760,  delay: 0.40 },
  { from: "renew",  to: "mfg",   strokeWidth: 4,  color: C.renew,  tco2e: 80,   delay: 0.48 },
  { from: "renew",  to: "off",   strokeWidth: 3,  color: C.renew,  tco2e: 40,   delay: 0.56 },
  { from: "mfg",   to: "s1",    strokeWidth: 18, color: C.mfg,    tco2e: 1840, delay: 0.64 },
  { from: "mfg",   to: "s2",    strokeWidth: 14, color: C.mfg,    tco2e: 840,  delay: 0.72 },
  { from: "off",   to: "s1",    strokeWidth: 6,  color: C.off,    tco2e: 340,  delay: 0.80 },
  { from: "off",   to: "s2",    strokeWidth: 6,  color: C.off,    tco2e: 380,  delay: 0.85 },
  { from: "fleet", to: "s1",    strokeWidth: 12, color: C.diesel, tco2e: 760,  delay: 0.90 },
  { from: "data",  to: "s2",    strokeWidth: 4,  color: C.elec,   tco2e: 200,  delay: 0.95 },
  { from: "mfg",   to: "s3",    strokeWidth: 24, color: C.mfg,    tco2e: 12000,delay: 1.0 },
  { from: "off",   to: "s3",    strokeWidth: 8,  color: C.off,    tco2e: 4200, delay: 1.05 },
  { from: "fleet", to: "s3",    strokeWidth: 4,  color: C.diesel, tco2e: 2810, delay: 1.10 },
];

function nodeById(id: string): FlowNode { return ALL_NODES.find(n => n.id === id)!; }

function curvePath(from: FlowNode, to: FlowNode): string {
  const x1 = from.x + NODE_W, y1 = from.y + NODE_H / 2;
  const x2 = to.x, y2 = to.y + NODE_H / 2;
  const dx = (x2 - x1) * 0.45;
  return `M ${x1},${y1} C ${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`;
}

function NodeCard({ node }: { node: FlowNode }) {
  return (
    <g>
      <rect x={node.x} y={node.y} width={NODE_W} height={NODE_H} rx={8}
        fill="var(--card)" stroke="var(--border)" strokeWidth={0.7} />
      <rect x={node.x + 1} y={node.y + 8} width={3.5} height={NODE_H - 16} rx={1.75}
        fill={node.color} />
      <text x={node.x + 12} y={node.y + 20} fontSize={10.5} fontWeight={600}
        fill="var(--foreground)">{node.label}</text>
      <text x={node.x + 12} y={node.y + 36} fontSize={9.5}
        fill="var(--muted-foreground)">{node.amount.toLocaleString("en-US")} tCO₂e</text>
    </g>
  );
}

export default function EnergyFlowPage() {
  const [hoveredPath, setHoveredPath] = useState<number | null>(null);
  const [tip, setTip] = useState({ x: 0, y: 0 });
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const isInView = useInView(svgRef, { once: true, amount: 0.2 });
  const shouldReduceMotion = useReducedMotion();

  const trackMouse = useCallback((e: React.MouseEvent) => {
    const r = wrapRef.current?.getBoundingClientRect();
    if (r) setTip({ x: e.clientX - r.left, y: e.clientY - r.top });
  }, []);

  const hp = hoveredPath !== null ? PATHS[hoveredPath] : null;
  const hpFrom = hp ? nodeById(hp.from) : null;
  const hpTo = hp ? nodeById(hp.to) : null;

  return (
    <>
      <motion.div
        ref={wrapRef}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="relative rounded-xl border border-border bg-card"
      >
        {/* Header with inline legend */}
        <div className="px-4 sm:px-5 py-4 border-b border-border flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-muted-foreground hidden sm:block">
            Flow widths proportional to energy volume. Hover to inspect.
          </p>
          <p className="text-xs text-muted-foreground sm:hidden">Swipe chart to explore all 3 columns →</p>
          <div className="flex flex-wrap gap-2 sm:gap-3 text-[11px] text-muted-foreground">
            {[
              { label: "Electricity", c: C.elec }, { label: "Gas", c: C.gas },
              { label: "Diesel", c: C.diesel }, { label: "Renewables", c: C.renew },
            ].map(item => (
              <span key={item.label} className="flex items-center gap-1.5">
                <span className="inline-block h-2 w-3 rounded-sm" style={{ backgroundColor: item.c, opacity: 0.85 }} />
                {item.label}
              </span>
            ))}
          </div>
        </div>

        {/* SVG chart — overflow-x-scroll so scrollbar is always visible on mobile */}
        <div className="px-2 sm:p-4 overflow-x-scroll">
          <svg ref={svgRef} viewBox="0 0 920 380" className="w-full min-w-[640px]" style={{ height: "clamp(280px, 50vw, 440px)" }} role="img" aria-label="Energy flow diagram showing inputs and outputs">
            <defs>
              <filter id="path-glow" x="-10%" y="-50%" width="120%" height="200%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="5" result="b"/>
                <feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
              </filter>
            </defs>

            {/* Column headers */}
            <text x={20 + NODE_W / 2} y={30} fontSize={9.5} fontWeight={700}
              textAnchor="middle" fill="var(--muted-foreground)" letterSpacing={1.4}>ENERGY SOURCES</text>
            <text x={396 + NODE_W / 2} y={30} fontSize={9.5} fontWeight={700}
              textAnchor="middle" fill="var(--muted-foreground)" letterSpacing={1.4}>CONSUMPTION</text>
            <text x={772 + NODE_W / 2} y={30} fontSize={9.5} fontWeight={700}
              textAnchor="middle" fill="var(--muted-foreground)" letterSpacing={1.4}>GHG SCOPE</text>

            {/* Column guide lines */}
            {[20 + NODE_W / 2, 396 + NODE_W / 2, 772 + NODE_W / 2].map(cx => (
              <line key={cx} x1={cx} y1={38} x2={cx} y2={365}
                stroke="var(--border)" strokeWidth={0.5} strokeDasharray="3 8" opacity={0.25} />
            ))}

            {/* Flow paths */}
            {PATHS.map((p, i) => {
              const from = nodeById(p.from);
              const to = nodeById(p.to);
              const d = curvePath(from, to);
              const isHovered = hoveredPath === i;
              const isDimmed = hoveredPath !== null && !isHovered;
              return (
                <g key={i}>
                  <motion.path
                    d={d} fill="none" stroke={p.color}
                    strokeWidth={p.strokeWidth}
                    strokeOpacity={isHovered ? 0.6 : isDimmed ? 0.05 : 0.2}
                    strokeLinecap="round"
                    animate={{ pathLength: isInView ? 1 : 0 }}
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.7,
                      delay: shouldReduceMotion ? 0 : p.delay,
                      ease: "easeInOut",
                    }}
                    filter={isHovered ? "url(#path-glow)" : undefined}
                    onMouseEnter={() => setHoveredPath(i)}
                    onMouseLeave={() => setHoveredPath(null)}
                    onMouseMove={trackMouse}
                    style={{ cursor: "pointer", transition: "stroke-opacity 0.25s" }}
                  />
                  {/* Animated direction indicator on hover */}
                  {isHovered && (
                    <path d={d} fill="none" stroke={p.color}
                      strokeWidth={2.5} strokeOpacity={0.8} strokeLinecap="round"
                      className="flow-active" style={{ pointerEvents: "none" }} />
                  )}
                </g>
              );
            })}

            {/* Nodes */}
            {ALL_NODES.map(n => <NodeCard key={n.id} node={n} />)}
          </svg>
        </div>

        {/* Hover tooltip */}
        {hp && hpFrom && hpTo && (
          <div
            className="absolute z-20 pointer-events-none bg-popover/95 border border-border rounded-lg px-3 py-2 shadow-xl backdrop-blur-sm text-xs"
            style={{ left: tip.x + 16, top: tip.y - 52 }}
          >
            <p className="font-medium text-foreground">{hpFrom.label} → {hpTo.label}</p>
            <p className="font-mono text-foreground mt-0.5">
              {hp.tco2e.toLocaleString("en-US")} <span className="text-muted-foreground">tCO₂e</span>
            </p>
          </div>
        )}

        {/* Summary footer */}
        <div className="px-4 py-3 border-t border-border grid grid-cols-3 gap-2 sm:gap-4 text-xs">
          <div>
            <p className="text-muted-foreground">Total Input</p>
            <p className="font-mono font-semibold text-foreground">4,140 tCO₂e</p>
          </div>
          <div className="text-center">
            <p className="text-muted-foreground">Largest Consumer</p>
            <p className="font-mono font-semibold text-foreground sm:hidden">Mfg · 2,200</p>
            <p className="font-mono font-semibold text-foreground hidden sm:block">Manufacturing · 2,200</p>
          </div>
          <div className="text-right">
            <p className="text-muted-foreground">Scope 3 Share</p>
            <p className="font-mono font-semibold text-foreground">82.5%</p>
          </div>
        </div>
      </motion.div>
    </>
  );
}
