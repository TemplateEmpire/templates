"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import {
  Heart,
  TrendingUp,
  AlertCircle,
  Users,
  Sparkles,
  CheckCircle2,
} from "lucide-react";
import { useMotionSafe } from "@/lib/motion";
import { Counter } from "@/components/ui/counter";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { TextScramble } from "@/components/ui/text-scramble";

/*
 * Team Pulse — Marketing showcase §02.5 (the kit's marquee moment).
 *
 * People-engagement workspace mock with three movements:
 *   1. 52-week engagement heatmap (8 employees × 52 weeks)
 *   2. Sentiment trend line (12 months) on the right rail
 *   3. At-risk pill list with manager actions
 *   4. Below: 4 people-metric tiles (eNPS, retention, hiring velocity,
 *      manager 1:1 cadence) with Counter
 *
 * Animation:
 *   · Heatmap cells reveal as a wave (left-to-right, top-to-bottom)
 *   · Sentiment line draws via GSAP stroke-dashoffset
 *   · Tiles count up with Counter on viewport entry
 *
 * All animation gated on prefers-reduced-motion at the GSAP layer.
 *
 * DEMO_CONTENT — employee names, sentiment values, at-risk reasons,
 * and metrics are placeholder. Replace with real HR data before
 * publishing. NEVER ship real employee names.
 */

interface Employee {
  id: string;
  initials: string;
  name: string;
  role: string;
  team: string;
  /** 52 weekly engagement scores (0-100) */
  weeks: number[];
  atRisk?: { reason: string };
}

interface SentimentPoint {
  month: string;
  value: number;
}

const EMPLOYEES: Employee[] = [
  {
    id: "e1",
    initials: "AC",
    name: "Alex Chen",
    role: "Sr. Engineer",
    team: "Platform",
    weeks: gen52(72, 92),
  },
  {
    id: "e2",
    initials: "SR",
    name: "Sam Rivera",
    role: "Designer",
    team: "Brand",
    weeks: gen52(80, 96),
  },
  {
    id: "e3",
    initials: "JP",
    name: "Jordan Park",
    role: "PM",
    team: "Growth",
    weeks: gen52(60, 78),
    atRisk: { reason: "Low pulse · 4w streak" },
  },
  {
    id: "e4",
    initials: "MR",
    name: "Morgan Reyes",
    role: "Engineer",
    team: "Platform",
    weeks: gen52(75, 94),
  },
  {
    id: "e5",
    initials: "CM",
    name: "Casey Morgan",
    role: "Ops",
    team: "People",
    weeks: gen52(82, 98),
  },
  {
    id: "e6",
    initials: "RA",
    name: "Riley Avery",
    role: "Designer",
    team: "Product",
    weeks: gen52(55, 72),
    atRisk: { reason: "Manager 1:1 · 3w gap" },
  },
  {
    id: "e7",
    initials: "TY",
    name: "Tomas Yáñez",
    role: "Engineer",
    team: "Data",
    weeks: gen52(78, 96),
  },
  {
    id: "e8",
    initials: "NL",
    name: "Nina Larsson",
    role: "Researcher",
    team: "Insights",
    weeks: gen52(83, 99),
  },
];

/** Pseudo-random 52-week walker between [low, high] */
function gen52(low: number, high: number): number[] {
  const out: number[] = [];
  let v = (low + high) / 2;
  // deterministic seed-ish
  let seed = low * 31 + high * 17;
  for (let i = 0; i < 52; i++) {
    seed = (seed * 9301 + 49297) % 233280;
    const drift = (seed / 233280 - 0.5) * 8;
    v = Math.max(low, Math.min(high, v + drift));
    out.push(Math.round(v));
  }
  return out;
}

const SENTIMENT: SentimentPoint[] = [
  { month: "May", value: 64 },
  { month: "Jun", value: 68 },
  { month: "Jul", value: 71 },
  { month: "Aug", value: 70 },
  { month: "Sep", value: 73 },
  { month: "Oct", value: 76 },
  { month: "Nov", value: 78 },
  { month: "Dec", value: 76 },
  { month: "Jan", value: 79 },
  { month: "Feb", value: 82 },
  { month: "Mar", value: 84 },
  { month: "Apr", value: 87 },
];

const TILES = [
  { id: "enps", label: "eNPS · this quarter", value: 64, suffix: "", icon: Heart },
  { id: "ret", label: "12mo retention", value: 94, suffix: "%", icon: CheckCircle2 },
  { id: "hire", label: "Time-to-hire (median)", value: 18, suffix: " d", icon: Users },
  { id: "1on1", label: "Manager 1:1 cadence", value: 92, suffix: "%", icon: TrendingUp },
] as const;

/** OKLCH heat ramp from cool to warm-rose */
function heatColor(v: number): string {
  const pct = Math.max(8, Math.min(95, v - 5));
  return `color-mix(in oklch, var(--brand-rose) ${pct}%, var(--bg-elevated))`;
}

export function TeamPulse() {
  const sectionRef = useRef<HTMLElement>(null);
  const sentimentRef = useRef<SVGSVGElement>(null);
  const safe = useMotionSafe();

  /* GSAP: heatmap wave + sentiment path draw */
  useGSAP(
    () => {
      if (!safe) return;
      const cells = sectionRef.current?.querySelectorAll<HTMLDivElement>(
        ".pulse-cell",
      );
      if (cells?.length) {
        gsap.from(cells, {
          opacity: 0,
          scale: 0.4,
          duration: 0.32,
          ease: "power2.out",
          stagger: (i) => (i % 52) * 0.005 + Math.floor(i / 52) * 0.04,
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 70%",
            once: true,
          },
        });
      }

      if (sentimentRef.current) {
        const path = sentimentRef.current.querySelector<SVGPathElement>(
          ".sentiment-line",
        );
        if (path) {
          const length = path.getTotalLength ? path.getTotalLength() : 600;
          gsap.set(path, {
            strokeDasharray: length,
            strokeDashoffset: length,
          });
          gsap.to(path, {
            strokeDashoffset: 0,
            duration: 1.6,
            delay: 0.5,
            ease: "power2.inOut",
            scrollTrigger: {
              trigger: sectionRef.current,
              start: "top 70%",
              once: true,
            },
          });
        }
      }
    },
    { scope: sectionRef, dependencies: [safe] },
  );

  const atRiskList = EMPLOYEES.filter((e) => e.atRisk);

  return (
    <section
      ref={sectionRef}
      id="team-pulse"
      aria-labelledby="tp-heading"
      className="relative overflow-hidden px-4 py-24 sm:px-6 lg:px-8 md:py-32"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header — adaptive reveal (desktop: Motion whileInView; mobile/SSR: CSS animate-fade-up). */}
        <RevealOnScroll
          variant="fade-up"
          className="mx-auto mb-12 max-w-2xl text-center"
        >
          <p className="mb-3 inline-flex items-center gap-2 rounded-full border border-(--brand-rose)/25 bg-(--brand-rose)/10 px-3 py-1 font-mono text-xs uppercase tracking-[0.08em] text-(--brand-rose)">
            <Sparkles className="size-3" aria-hidden="true" />
            <TextScramble charset="default" speed={28}>
              Sample data · 142 people
            </TextScramble>
          </p>
          <h2
            id="tp-heading"
            className="mb-4 font-bold leading-[1.05] tracking-[-0.025em] text-(--text-primary)"
            style={{ fontSize: "var(--step-4)" }}
          >
            Read the room, for{" "}
            <em className="not-italic text-(--brand-rose)">every</em> room.
          </h2>
          <p
            className="text-(--text-secondary) text-pretty"
            style={{ fontSize: "var(--step-1)" }}
          >
            Weekly pulse, sentiment trend, and at-risk signals, surfaced
            before exit interviews. Action lives one tap from the data.
          </p>
        </RevealOnScroll>

        {/* Main grid: heatmap + sentiment — adaptive staggered fade-up entries.
           Desktop path uses Motion whileInView via <RevealOnScroll>; mobile
           path retains the CSS animate-fade-up utility with the original
           80 ms stagger. */}
        <div className="grid gap-6 lg:grid-cols-[1.55fr_1fr]">
          {/* Heatmap — first child, no delay */}
          <RevealOnScroll
            variant="fade-up"
            className="overflow-x-auto rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-4 sm:p-6"
          >
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-(--text-tertiary)">
                Weekly engagement · trailing 52 weeks
              </span>
              <div className="flex items-center gap-2 font-mono text-[10px]">
                <span className="text-(--text-tertiary)">Cool</span>
                {[20, 40, 60, 80, 95].map((n) => (
                  <span
                    key={n}
                    className="size-3 rounded-sm"
                    style={{ background: heatColor(n) }}
                    aria-hidden="true"
                  />
                ))}
                <span className="text-(--text-tertiary)">Warm</span>
              </div>
            </div>
            <div
              className="grid gap-x-1 gap-y-4"
              style={{ gridTemplateColumns: "120px 1fr" }}
            >
              {EMPLOYEES.map((emp) => (
                <EmployeeRow key={emp.id} emp={emp} />
              ))}
            </div>
            <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.08em] text-(--text-tertiary)">
              Each cell = one teammate × one week · hover for value
            </p>
          </RevealOnScroll>

          {/* Right rail — sentiment line + at-risk (second child, 80ms stagger).
             RevealOnScroll wraps the <aside> to preserve the complementary
             landmark semantics while the adaptive entrance reveal happens on
             the outer wrapper. */}
          <RevealOnScroll variant="fade-up" delayMs={80}>
            <aside className="flex flex-col gap-6">
            {/* Sentiment chart */}
            <div className="rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-5">
              <div className="mb-3 flex items-baseline justify-between">
                <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-(--text-tertiary)">
                  Org sentiment · 12 months
                </p>
                <p className="font-mono text-sm font-semibold text-(--brand-rose)">
                  +23 pts
                </p>
              </div>
              <svg
                ref={sentimentRef}
                viewBox="0 0 280 110"
                className="block w-full"
                role="img"
                aria-label="Organisation sentiment trend over 12 months, rising 23 points"
              >
                <line
                  x1={10}
                  y1={20}
                  x2={270}
                  y2={20}
                  stroke="var(--border-subtle)"
                  strokeWidth={0.5}
                  strokeDasharray="2 4"
                />
                <line
                  x1={10}
                  y1={70}
                  x2={270}
                  y2={70}
                  stroke="var(--border-subtle)"
                  strokeWidth={0.5}
                  strokeDasharray="2 4"
                />
                <path
                  className="sentiment-line"
                  d={
                    "M " +
                    SENTIMENT.map(
                      (p, i) =>
                        `${10 + (i / (SENTIMENT.length - 1)) * 260} ${100 - ((p.value - 50) * 80) / 50}`,
                    ).join(" L ")
                  }
                  fill="none"
                  stroke="var(--brand-rose)"
                  strokeWidth={2}
                  strokeLinecap="round"
                />
                {SENTIMENT.map((p, i) => (
                  <circle
                    key={p.month}
                    cx={10 + (i / (SENTIMENT.length - 1)) * 260}
                    cy={100 - ((p.value - 50) * 80) / 50}
                    r={2.5}
                    fill="var(--brand-rose)"
                    stroke="var(--bg-surface)"
                    strokeWidth={1}
                  />
                ))}
              </svg>
              <div className="mt-3 flex justify-between font-mono text-[9.5px] text-(--text-tertiary)">
                {SENTIMENT.filter((_, i) => i % 2 === 0).map((p) => (
                  <span key={p.month}>{p.month}</span>
                ))}
              </div>
            </div>

            {/* At-risk teammates */}
            <div className="rounded-xl border border-(--status-away)/35 bg-(--status-away)/5 p-5">
              <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-(--status-away)">
                <AlertCircle className="size-3" aria-hidden="true" />
                At-risk pulse · {atRiskList.length}
              </div>
              <ul className="space-y-2">
                {atRiskList.map((e) => (
                  <li
                    key={e.id}
                    className="flex items-center gap-3 rounded-lg bg-(--bg-elevated) p-3"
                  >
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-(--brand-rose)/15 font-mono text-xs font-semibold text-(--brand-rose)">
                      {e.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-(--text-primary)">
                        {e.name}
                      </p>
                      <p className="truncate text-xs text-(--text-tertiary)">
                        {e.role} · {e.atRisk?.reason}
                      </p>
                    </div>
                    <button
                      type="button"
                      className="rounded-md border border-(--border-default) bg-(--bg-surface) px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.08em] text-(--text-secondary) transition-colors hover:bg-(--bg-elevated)"
                    >
                      Schedule 1:1
                    </button>
                  </li>
                ))}
              </ul>
            </div>
            </aside>
          </RevealOnScroll>
        </div>

        {/* Metric tiles */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {TILES.map((t) => (
            <div
              key={t.id}
              className="rounded-xl border border-(--border-subtle) bg-(--bg-surface) p-4"
            >
              <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.1em] text-(--text-tertiary)">
                <t.icon className="size-3 text-(--brand-rose)" aria-hidden="true" />
                {t.label}
              </div>
              <p
                className="font-bold tabular-nums text-(--text-primary)"
                style={{ fontSize: "var(--step-2)" }}
              >
                <Counter value={t.value} suffix={t.suffix} />
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function EmployeeRow({ emp }: { emp: Employee }) {
  return (
    <>
      <div className="flex items-center gap-2 pr-3">
        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-(--brand-rose)/15 font-mono text-[10px] font-semibold text-(--brand-rose)">
          {emp.initials}
        </span>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-(--text-primary)">
            {emp.name}
          </p>
          <p className="truncate font-mono text-[9.5px] text-(--text-tertiary)">
            {emp.team}
          </p>
        </div>
      </div>
      <div
        className="grid gap-[2px]"
        style={{
          gridTemplateColumns: "repeat(52, minmax(6px, 1fr))",
        }}
      >
        {emp.weeks.map((w, i) => (
          <div
            key={i}
            className="pulse-cell relative h-6 rounded-sm group/cell"
            style={{ background: heatColor(w) }}
            title={`${emp.name} · week ${i + 1} · ${w}/100`}
            aria-hidden="true"
          >
            <span
              className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 hidden -translate-x-1/2 whitespace-nowrap rounded-md border border-(--border-subtle) bg-(--bg-elevated) px-2 py-1 font-mono text-[10px] text-(--text-primary) shadow-md group-hover/cell:block"
              role="tooltip"
            >
              W{i + 1} · {w}/100
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
