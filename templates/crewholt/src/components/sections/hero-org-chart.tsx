"use client";

import { useLayoutEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

interface OrgNode {
  id: string;
  name: string;
  role: string;
  initials: string;
  color: string;
  x: number;
  y: number;
}

const CEO: OrgNode = {
  id: "ceo",
  name: "Alex Rivera",
  role: "Chief Executive Officer",
  initials: "AR",
  color: "var(--brand-rose)",
  x: 240,
  y: 30,
};

const VPS: OrgNode[] = [
  { id: "vp-eng", name: "Jordan Park", role: "VP Engineering", initials: "JP", color: "var(--brand-rose)",   x: 60,  y: 140 },
  { id: "vp-des", name: "Maya Chen",   role: "VP Design",      initials: "MC", color: "var(--viz-pink)", x: 240, y: 140 },
  { id: "vp-ops", name: "Sam Torres",  role: "VP Operations",  initials: "ST", color: "var(--viz-green)", x: 420, y: 140 },
];

interface ManagerNode extends OrgNode {
  parentId: string;
}

// 3rd tier — 4 managers reporting into the VPs (2 under Eng, 1 under Design,
// 1 under Ops). Crewholt is named for org structure; the hero chart should
// show that structure beyond the single-tier "CEO + 3 reports" baseline.
const MANAGERS: ManagerNode[] = [
  { id: "mgr-fe",  parentId: "vp-eng", name: "Priya Nair",  role: "Frontend Lead", initials: "PN", color: "var(--viz-indigo)", x: 0,   y: 250 },
  { id: "mgr-pl",  parentId: "vp-eng", name: "Tom Kerr",    role: "Platform Lead", initials: "TK", color: "var(--viz-amber)", x: 120, y: 250 },
  { id: "mgr-des", parentId: "vp-des", name: "Léa Dubois",  role: "UX Lead",       initials: "LD", color: "var(--viz-teal)", x: 240, y: 250 },
  { id: "mgr-ops", parentId: "vp-ops", name: "Yuki Tanaka", role: "RevOps Lead",   initials: "YT", color: "var(--viz-cyan)", x: 420, y: 250 },
];

// SVG paths — cubic-bezier from parent centre-bottom to child centre-top.
// Tier 1 → 2 connectors (CEO → VP) bend through a vertical midpoint; tier
// 2 → 3 connectors (VP → Manager) do the same on a shorter run so the
// structure reads top-down without crossing lines.
const NODE_W = 80;
const NODE_H = 52;
const TIER_CONNECTORS = [
  ...VPS.map((vp) => ({
    id: `ceo-${vp.id}`,
    d: `M ${CEO.x + NODE_W / 2} ${CEO.y + NODE_H} C ${CEO.x + NODE_W / 2} ${(CEO.y + vp.y) / 2 + 10} ${vp.x + NODE_W / 2} ${(CEO.y + vp.y) / 2 + 10} ${vp.x + NODE_W / 2} ${vp.y}`,
  })),
  ...MANAGERS.map((mgr) => {
    const parent = VPS.find((v) => v.id === mgr.parentId)!;
    return {
      id: `${parent.id}-${mgr.id}`,
      d: `M ${parent.x + NODE_W / 2} ${parent.y + NODE_H} C ${parent.x + NODE_W / 2} ${(parent.y + mgr.y) / 2 + 8} ${mgr.x + NODE_W / 2} ${(parent.y + mgr.y) / 2 + 8} ${mgr.x + NODE_W / 2} ${mgr.y}`,
    };
  }),
];

function OrgNodeCard({ node, delay }: { node: OrgNode; delay: number }) {
  return (
    <div
      className="org-node absolute flex flex-col items-center gap-1"
      style={{ left: node.x, top: node.y }}
    >
      <div
        className="h-[52px] w-[52px] sm:h-[56px] sm:w-[56px] rounded-full flex items-center justify-center text-sm font-semibold text-(--bg-deep) ring-2 ring-(--border-default)"
        style={{
          background: node.color,
          animationDelay: `${delay}ms`,
        }}
        aria-hidden="true"
      >
        {node.initials}
      </div>
      <div className="text-center w-28 sm:w-32">
        <p className="text-[11px] font-semibold text-(--text-primary) leading-tight truncate">
          {node.name}
        </p>
        <p className="text-[10px] text-(--text-tertiary) leading-tight truncate">
          {node.role}
        </p>
      </div>
    </div>
  );
}

/**
 * Animated SVG org chart for the HR hero section.
 * 3-tier structure (CEO → VPs → Managers) with stagger-drawn connectors and
 * fade-up node entrance. Respects prefers-reduced-motion.
 */
export function HeroOrgChart() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Scale the fixed-size 520x320 inner box down on narrow viewports without
  // touching the GSAP-animated layout. Inner uses transformOrigin top-left
  // so the chart hugs the top of its responsive aspect-ratio wrapper.
  //
  // useLayoutEffect (rather than useEffect) so the initial scale lands
  // BEFORE the browser paints — the chart sits inside an overflow-hidden
  // hero panel so a post-paint scale would briefly clip on narrow
  // viewports. ResizeObserver is feature-detected (mirrors ambient-glow's
  // guard) — older browsers and restricted webviews don't expose the
  // global; we fall back to a one-time scale on mount.
  useLayoutEffect(() => {
    const wrapper = wrapperRef.current;
    const inner = containerRef.current;
    if (!wrapper || !inner) return;

    const update = () => {
      const w = wrapper.clientWidth;
      const scale = Math.min(1, w / 520);
      inner.style.transform = `scale(${scale})`;
    };

    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(wrapper);
    return () => ro.disconnect();
  }, []);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) return;

      // Animate connector paths: draw from 0 length to full length.
      // Tier 1 → 2 connectors fire first (i=0-2), then tier 2 → 3 (i=3-6).
      const paths = containerRef.current?.querySelectorAll<SVGPathElement>(
        ".org-connector"
      );
      paths?.forEach((path, i) => {
        const len = path.getTotalLength();
        gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
        gsap.to(path, {
          strokeDashoffset: 0,
          duration: 0.6,
          delay: 0.3 + i * 0.1,
          ease: "power2.out",
        });
      });

      // Fade + slide nodes up after paths draw
      gsap.fromTo(
        ".org-node",
        { opacity: 0, y: 12 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.08,
          delay: 0.5,
          ease: "power2.out",
        }
      );
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={wrapperRef}
      className="relative mx-auto w-full max-w-[520px]"
      style={{ aspectRatio: "520 / 320" }}
      role="img"
      aria-label="Organisation chart showing CEO with three VP direct reports and four manager-level reports"
    >
      <div
        ref={containerRef}
        className="absolute top-0 left-0"
        style={{
          width: 520,
          height: 320,
          transformOrigin: "top left",
        }}
      >
        {/* SVG connector lines */}
        <svg
          className="absolute inset-0 w-full h-full overflow-visible"
          viewBox="0 0 520 320"
          fill="none"
          aria-hidden="true"
        >
          {TIER_CONNECTORS.map((cp) => (
            <path
              key={cp.id}
              className="org-connector"
              d={cp.d}
              stroke="var(--border-strong)"
              strokeWidth={1.5}
              fill="none"
            />
          ))}
        </svg>

        {/* CEO node */}
        <OrgNodeCard node={CEO} delay={0} />

        {/* VP tier */}
        {VPS.map((vp, i) => (
          <OrgNodeCard key={vp.id} node={vp} delay={200 + i * 80} />
        ))}

        {/* Manager tier */}
        {MANAGERS.map((mgr, i) => (
          <OrgNodeCard key={mgr.id} node={mgr} delay={500 + i * 70} />
        ))}
      </div>
    </div>
  );
}
