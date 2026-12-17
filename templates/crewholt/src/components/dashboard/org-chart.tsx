"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { orgNodes } from "@/lib/mock-data";

const NODE_W = 120;
const NODE_H = 56;
const SVG_W = 750;
const SVG_H = 296;

const DEPT_COLORS: Record<string, string> = {
  "Executive": "var(--brand-rose)",
  "Engineering": "var(--viz-indigo)",
  "Design": "var(--brand-coral)",
  "Product": "var(--status-active)",
  "Marketing": "var(--status-away)",
  "People": "var(--viz-magenta)",
  "Finance": "var(--viz-cyan)",
  "Sales": "var(--viz-teal)",
};

export function OrgChart() {
  const nodes = orgNodes;
  const chartRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!chartRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const paths = gsap.utils.toArray<SVGPathElement>(".org-edge");
      const nodeGroups = gsap.utils.toArray<SVGGElement>(".org-node");

      // Draw edges in
      paths.forEach((path) => {
        const length = path.getTotalLength();
        gsap.set(path, { strokeDasharray: length, strokeDashoffset: length });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 0.6,
          ease: "power2.inOut",
          scrollTrigger: {
            trigger: chartRef.current,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        });
      });

      // Pop-in nodes with stagger
      gsap.fromTo(
        nodeGroups,
        { opacity: 0, scale: 0.85, transformOrigin: "center center" },
        {
          opacity: 1,
          scale: 1,
          duration: 0.4,
          stagger: 0.06,
          ease: "back.out(1.4)",
          scrollTrigger: {
            trigger: chartRef.current,
            start: "top 85%",
            toggleActions: "play none none none",
          },
        }
      );
    },
    { scope: chartRef }
  );

  // Build edge list
  const edges: Array<{ from: (typeof nodes)[number]; to: (typeof nodes)[number] }> = [];
  for (const node of nodes) {
    if (node.parentId) {
      const parent = nodes.find((n) => n.id === node.parentId);
      if (parent) edges.push({ from: parent, to: node });
    }
  }

  return (
    <div
      ref={chartRef}
      className="w-full overflow-x-auto rounded-xl border border-(--border-default) bg-(--bg-surface) p-4"
      role="img"
      aria-label="Organisation chart"
    >
      <svg
        viewBox={`0 0 ${SVG_W} ${SVG_H}`}
        className="mx-auto block h-auto w-full min-w-[640px] max-w-[940px]"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        {/* Edges first */}
        {edges.map(({ from, to }) => {
          const x1 = from.x + NODE_W / 2;
          const y1 = from.y + NODE_H;
          const x2 = to.x + NODE_W / 2;
          const y2 = to.y;
          const midY = (y1 + y2) / 2;
          return (
            <path
              key={`${from.id}-${to.id}`}
              className="org-edge"
              d={`M${x1},${y1} C${x1},${midY} ${x2},${midY} ${x2},${y2}`}
              fill="none"
              stroke="var(--border-strong)"
              strokeWidth={1.5}
            />
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const color = DEPT_COLORS[node.department] ?? "var(--brand-rose)";
          const initials = node.name
            .split(" ")
            .map((p) => p[0])
            .join("")
            .slice(0, 2)
            .toUpperCase();

          return (
            <g key={node.id} className="org-node" transform={`translate(${node.x},${node.y})`} style={{ opacity: 0 }}>
              {/* Card */}
              <rect
                x={0}
                y={0}
                width={NODE_W}
                height={NODE_H}
                rx={8}
                fill="var(--bg-elevated)"
                stroke="var(--border-default)"
                strokeWidth={1}
              />
              {/* Left accent stripe */}
              <rect
                x={0}
                y={0}
                width={4}
                height={NODE_H}
                rx={4}
                fill={color}
              />
              {/* Avatar circle */}
              <circle cx={24} cy={NODE_H / 2} r={14} fill={`color-mix(in oklch, ${color} 16%, transparent)`} />
              <text
                x={24}
                y={NODE_H / 2 + 4}
                textAnchor="middle"
                fontSize={9}
                fontWeight={600}
                fill={color}
                fontFamily="system-ui, sans-serif"
              >
                {initials}
              </text>
              {/* Name */}
              <text
                x={44}
                y={22}
                fontSize={9.5}
                fontWeight={600}
                fill="var(--text-primary)"
                fontFamily="system-ui, sans-serif"
              >
                {node.name.split(" ")[0]}
              </text>
              {/* Title */}
              <text
                x={44}
                y={35}
                fontSize={8}
                fill="var(--text-secondary)"
                fontFamily="system-ui, sans-serif"
              >
                {node.role.length > 16 ? node.role.slice(0, 16) + "…"
                  : node.role}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
