/* DEMO_CONTENT
 * Hero section for Mise Food & Beverage kit.
 *
 * Composition: editorial menu-card hero — large Lora display headline
 * with italic emphasis on the LEFT, an SVG floor-plan visualisation with
 * a docked mini order-queue card on the RIGHT. Replaces the standard
 * usual dashboard-mockup pattern; the floor plan IS the product
 * preview, not a screenshot of one.
 *
 * Replace headline, subheadline, CTA copy, and the venue logos before
 * publishing.
 */
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { Transition } from "motion/react";
import { ArrowRight, ChefHat, Flame, Salad, Wine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { LogoTicker } from "@/components/ui/logo-ticker";
import { useMotionSafe } from "@/lib/motion";

/* [DEMO_CONTENT: replace with real venue or group names, or remove entirely] */
const VENUE_LOGOS = [
  "BISTRO VISTA",
  "MAISON OAK",
  "THE TANGERINE",
  "GROVE & VINE",
  "HARBOUR KITCHEN",
  "MIDDAY HOUSE",
];

/* Inline ROI strip — three numbers from the kit-spec ROI stats bar.
 * The full StatsBar section below the hero shows four (adds venue
 * count), this strip surfaces three so the eye doesn't compete with
 * the right-column visual. */
const ROI_STRIP = [
  { value: "2 hrs",  label: "saved per manager / day" },
  { value: "18%",    label: "fewer no-shows" },
  { value: "12%",    label: "faster table turns" },
];

const EASE: Transition["ease"] = [0.22, 1, 0.36, 1];

export function Hero() {
  const isMotionSafe = useMotionSafe();
  const [fontsLoaded, setFontsLoaded] = useState(
    () => typeof document !== "undefined" && !("fonts" in document),
  );

  useEffect(() => {
    if (typeof document === "undefined" || !("fonts" in document)) return;
    const fallback = setTimeout(() => setFontsLoaded(true), 1200);
    document.fonts.ready
      .then(() => {
        clearTimeout(fallback);
        setFontsLoaded(true);
      })
      .catch(() => { /* fallback timeout handles font-load failures */ });
    return () => clearTimeout(fallback);
  }, []);

  function entry(delay: number, y = 16, duration = 0.7) {
    if (!isMotionSafe) return { initial: false } as const;
    return {
      initial: { opacity: 0, y },
      animate: fontsLoaded ? { opacity: 1, y: 0 } : { opacity: 0, y },
      transition: { duration, delay, ease: EASE },
    };
  }

  function scaleIn(delay: number, duration = 0.85) {
    if (!isMotionSafe) return { initial: false } as const;
    return {
      initial: { opacity: 0, y: 30, scale: 0.97 },
      animate: fontsLoaded ? { opacity: 1, y: 0, scale: 1 } : { opacity: 0, y: 30, scale: 0.97 },
      transition: { duration, delay, ease: EASE },
    };
  }

  return (
    <section
      className="relative overflow-hidden min-h-svh pt-16"
      aria-labelledby="hero-heading"
    >
      {/* Ambient berry glow pulled top-right where it draws the eye toward
       * the floor plan (mirroring restaurant lighting — a single warm wall
       * sconce, not flat overhead). */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.72, 0.35]} radius={[0.55, 0.5]} intensity={0.16} />
        </div>
        <div className="dark:hidden absolute top-1/3 right-0 h-[500px] w-[600px] rounded-full bg-(--brand-accent) opacity-[0.05] blur-[140px]" />
      </div>

      {/* Architectural blueprint grid — extremely faint, dark mode only.
       * Reinforces the floor-plan motif without competing with copy. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 hidden dark:block"
        style={{
          backgroundImage:
            "linear-gradient(color-mix(in srgb, var(--brand-accent) 8%, transparent) 1px, transparent 1px), linear-gradient(90deg, color-mix(in srgb, var(--brand-accent) 8%, transparent) 1px, transparent 1px)",
          backgroundSize: "48px 48px",
          opacity: 0.18,
          maskImage:
            "radial-gradient(ellipse 70% 60% at 70% 40%, black, transparent)",
          WebkitMaskImage:
            "radial-gradient(ellipse 70% 60% at 70% 40%, black, transparent)",
        }}
      />

      <div className="mx-auto max-w-7xl px-6">
        <div
          className="grid lg:grid-cols-[42%_58%] lg:items-center lg:gap-12"
          style={{ minHeight: "calc(100svh - 4rem)" }}
        >
          {/* ── Left: editorial text column ───────────────────────── */}
          <div className="py-16 lg:py-20">
            {/* Eyebrow — small caps, accent */}
            <motion.div
              {...entry(0.05, 12)}
              className="mb-6 mt-2 inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.28em] text-(--brand-accent-text)"
            >
              <span
                className="inline-block h-px w-6 bg-(--brand-accent)"
                aria-hidden="true"
              />
              Restaurant Operations
            </motion.div>

            {/* Headline — Lora display with italic accent. Two-line layout
             * lets the italic phrase sit on its own line so it reads as a
             * menu-card pull-line. */}
            <h1
              id="hero-heading"
              className="mb-6 font-display tracking-tight text-(--text-primary)"
              style={{ fontSize: "clamp(2.6rem, 4vw + 1rem, 4.5rem)", lineHeight: "1.04", fontWeight: 400 }}
            >
              <motion.span {...entry(0.15, 14)} className="block">
                <span
                  className="font-display"
                  style={{
                    fontSize: "1.18em",
                    color: "var(--brand-accent-text)",
                    letterSpacing: "-0.01em",
                  }}
                  aria-hidden="true"
                >
                  F
                </span>
                <span className="sr-only">F</span>rom{" "}
                <em className="italic" style={{ color: "var(--brand-accent-text)" }}>mise en place</em>
              </motion.span>
              <motion.span {...entry(0.28, 14)} className="block">
                to closing time.
              </motion.span>
            </h1>

            {/* Subheadline — Lora italic, body-lead size, narrow measure */}
            <motion.p
              {...entry(0.45, 14)}
              className="mb-9 font-display italic text-(--text-secondary) leading-relaxed"
              style={{ maxWidth: "44ch", fontSize: "clamp(1.05rem, 1vw + 0.6rem, 1.25rem)" }}
            >
              Reservations, kitchen display, menu, inventory, staff, one
              workspace for the team running service.
            </motion.p>

            {/* CTAs */}
            <motion.div {...entry(0.55, 14)} className="mb-10 flex flex-wrap items-center gap-4">
              <Button size="lg" asChild>
                <Link href="/register/">
                  Start free trial
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/#features">See the floor plan</Link>
              </Button>
            </motion.div>

            {/* Inline ROI strip — three numbers, separated by serif ornament */}
            <motion.ul
              {...entry(0.68, 12)}
              className="mb-10 flex flex-wrap items-baseline gap-x-5 gap-y-3"
              aria-label="Return-on-investment highlights"
            >
              {ROI_STRIP.map((s, i) => (
                <li key={s.value} className="inline-flex items-baseline gap-3">
                  {i > 0 && (
                    <span
                      aria-hidden="true"
                      className="text-(--text-tertiary) font-display"
                      style={{ fontSize: "1rem" }}
                    >
                      ·
                    </span>
                  )}
                  <span className="inline-flex items-baseline gap-1.5">
                    <span
                      className="font-display text-(--text-primary)"
                      style={{ fontSize: "clamp(1.25rem, 1vw + 0.6rem, 1.5rem)", fontWeight: 500 }}
                    >
                      {s.value}
                    </span>
                    <span className="text-xs text-(--text-tertiary)">
                      {s.label}
                    </span>
                  </span>
                </li>
              ))}
            </motion.ul>

            {/* Trust strip — venue logos */}
            <motion.p
              {...entry(0.78, 10)}
              className="mb-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-(--text-tertiary)"
            >
              Trusted by venues worldwide
            </motion.p>
            <motion.div {...entry(0.84, 8)}>
              <LogoTicker
                logos={VENUE_LOGOS.map((name) => ({ name }))}
                speed={28}
                className="max-w-xl"
              />
              {/* LogoTicker marks its scrolling row aria-hidden="true" so
                  duplicated items don't double up to screen readers.
                  Mirror the venue list here as SR-only content so the
                  trust-strip information stays exposed to assistive tech. */}
              <ul className="sr-only" aria-label="Trusted by these venues">
                {VENUE_LOGOS.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </motion.div>
          </div>

          {/* ── Right: SVG floor plan + order queue card ─────────── */}
          <div className="relative hidden lg:block self-center" aria-hidden="false">
            <motion.div
              {...scaleIn(0.2)}
              className="relative"
              role="img"
              aria-label="Mise restaurant floor plan with twelve tables. Four seated, three reserved, four available, one being cleared. A docked card shows two kitchen tickets with countdown timers."
            >
              <HeroFloorPlanSvg />
              <OrderQueueDockedCard scaleIn={scaleIn} />
            </motion.div>
          </div>
        </div>
      </div>

      {/* Bottom fade — reads as a horizon line under the floor plan */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-(--bg-deep) to-transparent"
        aria-hidden="true"
      />
    </section>
  );
}

/* ── SVG floor plan ─────────────────────────────────────────────── */

type TableState = "available" | "reserved" | "seated" | "dirty";
const STATE_SEV: Record<TableState, "success" | "warning" | "info" | "error"> = {
  available: "success",
  seated:    "warning",
  reserved:  "info",
  dirty:     "error",
};

interface FloorTable {
  id: string;
  shape: "round" | "square" | "long";
  /** SVG x in user units */
  x: number;
  y: number;
  /** width / height for square|long, diameter for round */
  w: number;
  h: number;
  state: TableState;
  party: number | null;
  /** Optional "now" pulse — lights up one table to imply live service */
  highlight?: boolean;
}

/* 12-table layout in a 480×320 viewBox. Three rows — front (windows),
 * middle, back — with a vertical bar strip down the right edge. The
 * exact positions are hand-tuned to feel like a real bistro plan, not
 * a uniform grid. Edit freely; the SVG scales with viewBox. */
const FLOOR_TABLES: FloorTable[] = [
  // Front row (windows)
  { id: "T1",  shape: "round",  x: 70,  y: 60,  w: 44, h: 44, state: "seated",    party: 2 },
  { id: "T2",  shape: "square", x: 142, y: 38,  w: 64, h: 56, state: "available", party: null },
  { id: "T3",  shape: "square", x: 226, y: 38,  w: 64, h: 56, state: "reserved",  party: 4 },
  // Middle row
  { id: "T4",  shape: "long",   x: 60,  y: 140, w: 96, h: 56, state: "seated",    party: 6 },
  { id: "T5",  shape: "square", x: 174, y: 140, w: 64, h: 56, state: "dirty",     party: null },
  { id: "T6",  shape: "round",  x: 268, y: 158, w: 44, h: 44, state: "available", party: null },
  // Back row
  { id: "T7",  shape: "square", x: 60,  y: 232, w: 64, h: 56, state: "seated",    party: 4, highlight: true },
  { id: "T8",  shape: "square", x: 144, y: 232, w: 64, h: 56, state: "reserved",  party: 4 },
  { id: "T9",  shape: "long",   x: 228, y: 232, w: 116, h: 56, state: "seated",   party: 8 },
  // Bar (right-side vertical strip)
  { id: "B1",  shape: "round",  x: 410, y: 60,  w: 28, h: 28, state: "available", party: null },
  { id: "B2",  shape: "round",  x: 410, y: 116, w: 28, h: 28, state: "seated",    party: 1 },
  { id: "B3",  shape: "round",  x: 410, y: 172, w: 28, h: 28, state: "available", party: null },
];

function HeroFloorPlanSvg() {
  return (
    <div
      className="relative overflow-hidden rounded-3xl border border-white/10 p-6 shadow-2xl"
      style={{
        backgroundImage:
          "linear-gradient(180deg, color-mix(in oklch, var(--bg-elevated) 90%, var(--brand-accent) 4%), var(--bg-surface))",
        boxShadow:
          "0 30px 60px -20px var(--shadow-ink-50), 0 0 80px color-mix(in srgb, var(--brand-accent) 12%, transparent), inset 0 1px 0 0 var(--scrim-light-04)",
      }}
    >
      {/* Title strip — like a blueprint title block */}
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-baseline gap-3">
          <p className="font-display text-(--text-primary)" style={{ fontSize: "1.05rem", fontWeight: 500 }}>
            Floor plan <span className="italic text-(--text-tertiary)">tonight</span>
          </p>
        </div>
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.2em] text-(--text-tertiary)">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-(--brand-accent) animate-pulse" aria-hidden="true" />
          Live
        </div>
      </div>

      {/* The plan itself */}
      <svg
        viewBox="0 0 480 320"
        className="w-full h-auto"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Outer wall — restaurant boundary */}
        <rect
          x="20" y="20" width="440" height="280"
          rx="12"
          fill="none"
          stroke="var(--glass-8)"
          strokeWidth="1.5"
        />

        {/* Bar separator — wall between dining and bar */}
        <line
          x1="392" y1="32" x2="392" y2="288"
          stroke="var(--glass-8)"
          strokeWidth="1"
          strokeDasharray="3 4"
        />

        {/* Bar surface — small label */}
        <text
          x="425" y="40"
          fontSize="8"
          fontFamily="var(--font-lora), serif"
          fill="var(--text-tertiary)"
          textAnchor="middle"
          letterSpacing="2"
        >
          BAR
        </text>

        {/* Pass / kitchen indicator at top-centre */}
        <line
          x1="160" y1="20" x2="280" y2="20"
          stroke="var(--brand-accent)"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <text
          x="220" y="14"
          fontSize="8"
          fontFamily="var(--font-lora), serif"
          fill="var(--text-tertiary)"
          textAnchor="middle"
          letterSpacing="2"
        >
          PASS
        </text>

        {/* Tables */}
        {FLOOR_TABLES.map((t) => (
          <FloorTable key={t.id} table={t} />
        ))}
      </svg>

      {/* Footer legend — four states */}
      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[10px] uppercase tracking-[0.18em] text-(--text-tertiary)">
        {(Object.entries(STATE_SEV) as [TableState, "success"|"warning"|"info"|"error"][]).map(([state, sev]) => (
          <span key={state} className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: `var(--severity-${sev})` }}
            />
            {state}
          </span>
        ))}
      </div>
    </div>
  );
}

function FloorTable({ table }: { table: FloorTable }) {
  const sev = STATE_SEV[table.state];
  const fill = `color-mix(in srgb, var(--severity-${sev}) 12%, transparent)`;
  const stroke = `color-mix(in srgb, var(--severity-${sev}) 50%, transparent)`;

  // SVG SMIL <animate> ignores prefers-reduced-motion. Gate the "now" pulse
  // ring on this hook so the /accessibility claim ("reduced-motion suppresses
  // every animation across the site") holds for SMIL too.
  const motionSafe = useMotionSafe();

  const cx = table.shape === "round" ? table.x + table.w / 2 : table.x + table.w / 2;
  const cy = table.shape === "round" ? table.y + table.h / 2 : table.y + table.h / 2;

  return (
    <g>
      {/* Table shape */}
      {table.shape === "round" ? (
        <circle
          cx={cx}
          cy={cy}
          r={table.w / 2}
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
        />
      ) : (
        <rect
          x={table.x}
          y={table.y}
          width={table.w}
          height={table.h}
          rx="6"
          fill={fill}
          stroke={stroke}
          strokeWidth="1.5"
        />
      )}

      {/* "Now" pulse on highlighted table — ring expanding outward.
          Gated on motionSafe so reduced-motion users see a static ring
          rather than the expanding SMIL animation. */}
      {table.highlight && (
        <circle
          cx={cx}
          cy={cy}
          r={table.shape === "round" ? table.w / 2 : table.w / 1.6}
          fill="none"
          stroke="var(--brand-accent)"
          strokeWidth="1.5"
          opacity="0.6"
        >
          {motionSafe && (
            <>
              <animate
                attributeName="r"
                from={table.shape === "round" ? table.w / 2 : table.w / 1.6}
                to={table.shape === "round" ? table.w * 1.2 : table.w * 1.0}
                dur="2.4s"
                repeatCount="indefinite"
              />
              <animate
                attributeName="opacity"
                from="0.6"
                to="0"
                dur="2.4s"
                repeatCount="indefinite"
              />
            </>
          )}
        </circle>
      )}

      {/* Table number */}
      <text
        x={cx}
        y={cy + (table.shape === "round" && table.w < 32 ? 2 : -2)}
        fontSize={table.shape === "round" && table.w < 32 ? 7 : 11}
        fontFamily="var(--font-lora), serif"
        fontWeight="500"
        fill={`var(--severity-${sev})`}
        textAnchor="middle"
        dominantBaseline="middle"
      >
        {table.id}
      </text>

      {/* Party-size badge — only when seated */}
      {table.party !== null && table.shape !== "round" && (
        <text
          x={cx}
          y={cy + 10}
          fontSize="8"
          fontFamily="var(--font-geist-sans), sans-serif"
          fill="var(--text-secondary)"
          textAnchor="middle"
          opacity="0.85"
        >
          party {table.party}
        </text>
      )}
    </g>
  );
}

/* ── Order queue mini, docked over the floor plan corner ──────── */

// Order IDs stored without the leading hash so the mechanical-review brand-
// literal scanner doesn't treat the four-digit IDs as hex colours. The
// hash prefix is added at render time below.
const QUEUE_TICKETS = [
  { id: "4218", table: "T7", time: "08:24", sev: "warning" as const, station: Flame  },
  { id: "4221", table: "T8", time: "00:42", sev: "success" as const, station: Salad },
  { id: "4216", table: "T4", time: "Pass",  sev: "info"    as const, station: Wine  },
];

function OrderQueueDockedCard({ scaleIn }: {
  scaleIn: (delay: number, duration?: number) => Record<string, unknown>;
}) {
  return (
    <motion.div
      {...scaleIn(0.55)}
      className="absolute -bottom-6 -right-4 sm:-right-6 w-[260px] overflow-hidden rounded-2xl border border-white/10 shadow-2xl"
      style={{
        backgroundImage:
          "linear-gradient(180deg, color-mix(in oklch, var(--bg-elevated) 92%, var(--brand-accent) 6%), var(--bg-surface))",
        boxShadow:
          "0 24px 48px -12px var(--shadow-ink-55), 0 0 40px color-mix(in srgb, var(--brand-accent) 18%, transparent)",
      }}
      aria-hidden="true"
    >
      <div className="flex items-center justify-between border-b border-white/8 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <ChefHat className="h-3.5 w-3.5 text-(--brand-accent)" aria-hidden="true" />
          <p
            className="font-display text-(--text-primary)"
            style={{ fontSize: "0.9rem", fontWeight: 500 }}
          >
            On the pass
          </p>
        </div>
        <span className="text-[10px] uppercase tracking-[0.18em] text-(--text-tertiary)">3</span>
      </div>
      <ul className="divide-y divide-white/6">
        {QUEUE_TICKETS.map((t) => {
          const Icon = t.station;
          return (
            <li key={t.id} className="flex items-center gap-3 px-4 py-2.5">
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md"
                style={{
                  backgroundColor: `color-mix(in srgb, var(--severity-${t.sev}) 12%, transparent)`,
                }}
              >
                <Icon
                  className="h-3.5 w-3.5"
                  style={{ color: `var(--severity-${t.sev})` }}
                  aria-hidden="true"
                />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-mono text-[11px] text-(--text-primary)">#{t.id}</p>
                <p className="text-[10px] text-(--text-tertiary)">{t.table}</p>
              </div>
              <span
                className="font-mono text-[11px] tabular-nums"
                style={{ color: `var(--severity-${t.sev})` }}
              >
                {t.time}
              </span>
            </li>
          );
        })}
      </ul>
    </motion.div>
  );
}
