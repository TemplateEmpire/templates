/* DEMO_CONTENT
 * Hero section for Rift Gaming/Esports kit.
 * Replace headline, CTA copy, sponsor org strip, and the bracket+leaderboard
 * sample data before publishing. Bracket SVG and leaderboard rows are fully
 * token-driven — connector glow, tier-badge colours, and rank highlight all
 * cascade from --brand-accent and the chart palette in globals.css.
 *
 * Design intent:
 *   - Distinctly esports-broadcast aesthetic — NOT a generic SaaS dashboard
 *     mockup. Right column presents two broadcast graphics (bracket +
 *     leaderboard) framed as standalone scoreboard cards.
 *   - Oxanium uppercase headline for stage-typography drama.
 *   - Indigo glow + scan-line CSS overlay for neon/electric energy.
 *   - Crown icon + glow box on the bracket champion and the #1 leaderboard
 *     row so the eye lands on the win conditions immediately.
 *
 * Animation: declarative entry only — CSS `.animate-fade-up` /
 * `.animate-scale-in` with staggered `animationDelay`. The `AmbientGlow`
 * WebGL backdrop is the only runtime-state animation here, kept as a
 * Client subtree via the existing `AmbientGlow` component (which carries
 * its own `"use client"` directive). This file is a Server Component.
 */
import Link from "next/link";
import { ArrowRight, Trophy, Crown, Radio } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";
import { BRAND } from "@/lib/tokens";

/* Convert a hex colour string (hash followed by 6 hex digits, RRGGBB) into a
 * 0-1 normalised RGB tuple for AmbientGlow's WebGL uniform. Falls back to
 * BRAND.primary.accent — the static hex mirror of `--p-accent-600` in
 * tokens.ts (rebrand-safe). */
function hexToRgbTuple(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16) / 255;
  const g = parseInt(h.slice(2, 4), 16) / 255;
  const b = parseInt(h.slice(4, 6), 16) / 255;
  return [r, g, b];
}
const BRAND_ACCENT_RGB = hexToRgbTuple(BRAND.primary.accent);

/* [DEMO_CONTENT: replace with real partner / sponsor org names or remove] */
const ORG_LOGOS = [
  "APEX RIDERS",
  "NOVA ESPORTS",
  "VORTEX GAMING",
  "LYNX SQUADRON",
  "ZENITH LEAGUE",
  "ARCANE CIRCUIT",
];

/* 4-team single-elim bracket. Team object includes `tag` (3-letter
 * abbreviation, esports-broadcast convention) and `colour` (CSS var
 * referencing chart palette) so the broadcast graphic feels brand-coded
 * even at glance speed. */
type BracketTeam = { name: string; tag: string; score: number; winner: boolean };
type BracketMatch = { teams: [BracketTeam, BracketTeam] };

const BRACKET_R1: readonly [BracketMatch, BracketMatch] = [
  {
    teams: [
      { name: "Apex Riders",   tag: "APX", score: 3, winner: true  },
      { name: "Nova Esports",  tag: "NVA", score: 2, winner: false },
    ],
  },
  {
    teams: [
      { name: "Vortex Gaming", tag: "VTX", score: 0, winner: false },
      { name: "Lynx Squadron", tag: "LNX", score: 3, winner: true  },
    ],
  },
];
const BRACKET_FINAL: BracketMatch = {
  teams: [
    { name: "Apex Riders",   tag: "APX", score: 3, winner: true  },
    { name: "Lynx Squadron", tag: "LNX", score: 1, winner: false },
  ],
};

type LeaderRow = {
  rank: number;
  gamertag: string;
  tier: "Diamond" | "Platinum" | "Gold";
  score: number;
  delta: number;
};
const LEADERBOARD: readonly LeaderRow[] = [
  { rank: 1, gamertag: "Cypher", tier: "Diamond",  score: 2847, delta:  3 },
  { rank: 2, gamertag: "Volta",  tier: "Diamond",  score: 2791, delta:  0 },
  { rank: 3, gamertag: "Hex",    tier: "Platinum", score: 2755, delta: -1 },
  { rank: 4, gamertag: "Vapor",  tier: "Platinum", score: 2712, delta:  2 },
  { rank: 5, gamertag: "Quark",  tier: "Gold",     score: 2690, delta:  0 },
];

const TIER_COLOUR: Record<LeaderRow["tier"], string> = {
  Diamond:  "var(--chart-2)",            /* neon cyan */
  Platinum: "var(--chart-1)",            /* indigo light */
  Gold:     "var(--severity-warning)",   /* amber — neutral metal, intentional */
};

/* Repeating horizontal scan-line CSS. Subtle (3% indigo) — adds the
 * broadcast-graphic texture without drawing attention. Pulled out so we
 * can apply it to multiple cards via a single inline style without
 * polluting globals.css. */
const SCAN_LINE_STYLE: React.CSSProperties = {
  backgroundImage:
    "repeating-linear-gradient(0deg, transparent 0px, transparent 3px, color-mix(in oklch, var(--brand-accent) 3%, transparent) 3px, color-mix(in oklch, var(--brand-accent) 3%, transparent) 4px)",
};

export function Hero() {
  return (
    <section className="relative overflow-hidden min-h-svh pt-16" aria-labelledby="hero-heading">
      {/* ── Backdrop layer ────────────────────────────────────────── */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        {/* Indigo ambient glow — WebGL gradient, positioned in the
         * negative space BETWEEN the text column and the broadcast cards
         * so it visibly bleeds in the gap rather than being obscured by
         * the cards' opaque surfaces. Color sourced from BRAND.primary
         * .accent (mirrors --p-accent-600) so a rebrand cascades through
         * tokens.ts in a single edit. */}
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow
            color={BRAND_ACCENT_RGB}
            centre={[0.5, 0.55]}
            radius={[0.55, 0.7]}
            intensity={0.65}
          />
        </div>
        {/* Secondary CSS rim glow — sits at top-right, simulates broadcast
         * stage lighting catching the bracket card from above. Combined
         * with the AmbientGlow + card shadows, this gives the right
         * column a layered neon-stage feel. */}
        <div className="hidden dark:block absolute top-0 right-0 h-[420px] w-[560px] rounded-full bg-(--brand-accent) opacity-[0.18] blur-[110px]" />
        {/* Bottom-left rim glow — anchors the headline column with a
         * subtle indigo wash, balances the right-side stage light. */}
        <div className="hidden dark:block absolute bottom-0 left-0 h-[380px] w-[480px] rounded-full bg-(--brand-accent) opacity-[0.10] blur-[120px]" />
        <div className="dark:hidden absolute top-1/3 right-0 h-[500px] w-[600px] rounded-full bg-(--brand-accent) opacity-[0.08] blur-[140px]" />

        {/* Corner scan-line accents — top-right and bottom-left, broadcast-graphic feel */}
        <div className="absolute top-16 right-0 h-px w-72 bg-gradient-to-l from-transparent via-(--brand-accent)/40 to-transparent" />
        <div className="absolute top-16 right-0 h-72 w-px bg-gradient-to-b from-(--brand-accent)/40 via-transparent to-transparent" />
        <div className="absolute bottom-0 left-0 h-px w-72 bg-gradient-to-r from-transparent via-(--brand-accent)/30 to-transparent" />
        <div className="absolute bottom-0 left-0 h-72 w-px bg-gradient-to-t from-(--brand-accent)/30 via-transparent to-transparent" />
      </div>

      <div className="mx-auto max-w-7xl px-6">
        <div
          className="grid lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-12"
          style={{ minHeight: "calc(100svh - 4rem)" }}
        >
          {/* ── Left column ────────────────────────────────────────── */}
          <div className="py-16 lg:py-20">
            <div
              className="animate-fade-up mb-8 inline-flex items-center gap-3 rounded-full border border-(--brand-accent)/25 bg-(--brand-accent)/8 px-4 py-1.5"
              style={{ animationDelay: "50ms" }}
            >
              <Trophy className="h-3.5 w-3.5 text-(--brand-accent)" aria-hidden="true" />
              <span className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
                Tournaments &middot; Teams &middot; Live Streams
              </span>
            </div>

            {/* Stage-typography headline — Oxanium uppercase, line-broken
             * for stadium drama. Tagline mirrors SITE_CONFIG.tagline. */}
            <h1
              id="hero-heading"
              className="mb-7 font-display font-semibold uppercase text-(--text-primary)"
              style={{
                fontSize: "clamp(2.75rem, 5vw + 0.5rem, 5.25rem)",
                lineHeight: "0.98",
                letterSpacing: "-0.015em",
              }}
            >
              <span className="animate-fade-up block" style={{ animationDelay: "150ms" }}>
                Compete.
              </span>
              <span
                className="animate-fade-up block italic"
                style={{ color: "var(--brand-accent)", animationDelay: "280ms" }}
              >
                Watch.
              </span>
              <span className="animate-fade-up block" style={{ animationDelay: "410ms" }}>
                Dominate.
              </span>
            </h1>

            <p
              className="animate-fade-up mb-10 text-(--text-secondary) leading-relaxed"
              style={{ maxWidth: "52ch", fontSize: "clamp(1.05rem, 1.2vw + 0.5rem, 1.2rem)", animationDelay: "500ms" }}
            >
              From local LAN to championship finals, {SITE_CONFIG.name} gives organisers brackets,
              roster management, live match tracking, and stream integration in one platform built
              for competitive gaming.
            </p>

            <div
              className="animate-fade-up mb-12 flex flex-wrap items-center gap-4"
              style={{ animationDelay: "600ms" }}
            >
              <Button size="lg" asChild>
                <Link href="/register/">
                  Start a tournament
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/#features">Watch live matches</Link>
              </Button>
            </div>

            <p
              className="animate-fade-up mb-4 font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--text-tertiary)"
              style={{ animationDelay: "720ms" }}
            >
              Trusted by leagues and organisations
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
              {ORG_LOGOS.map((name, i) => (
                <span
                  key={name}
                  className="animate-fade-up font-display text-[10px] font-medium uppercase tracking-[0.2em] text-(--text-primary) opacity-55"
                  style={{ animationDelay: `${780 + i * 40}ms` }}
                >
                  {name}
                </span>
              ))}
            </div>
          </div>

          {/* ── Right column — broadcast graphics (desktop only) ──── */}
          <div className="hidden lg:flex flex-col gap-5 self-stretch py-16 lg:py-20" aria-hidden="true">
            {/* SVG drop-shadow filter — used by bracket connectors for the
             * indigo glow effect. Defined ONCE, both cards reference it. */}
            <svg width="0" height="0" className="absolute" aria-hidden="true">
              <defs>
                <filter id="indigo-glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur in="SourceGraphic" stdDeviation="2" result="blur" />
                  <feFlood floodColor="var(--brand-accent)" floodOpacity="0.6" result="colour" />
                  <feComposite in="colour" in2="blur" operator="in" result="glow" />
                  <feMerge>
                    <feMergeNode in="glow" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
            </svg>

            <BroadcastBracketCard />
            <LeaderboardCard />
          </div>
        </div>
      </div>

      {/* Bottom fade — softens transition into the next section */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-(--bg-deep) to-transparent"
        aria-hidden="true"
      />
    </section>
  );
}

/* ─────────────────────────────────────────────────────────────────────
 * Broadcast-style bracket card — frames the bracket SVG as a standalone
 * esports scoreboard graphic. Header bar with LIVE indicator, hex/scan
 * line texture inside, glowing indigo border.
 * ─────────────────────────────────────────────────────────────────────
 */
function BroadcastBracketCard() {
  return (
    <div
      className="animate-scale-in relative flex-[1.6] overflow-hidden rounded-2xl border border-(--brand-accent)/25 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) shadow-[0_0_50px_var(--brand-glow),inset_0_1px_0_oklch(1_0_0/0.04)]"
      style={{ animationDelay: "250ms" }}
    >
      {/* Scan-line texture — subtle */}
      <div className="pointer-events-none absolute inset-0" style={SCAN_LINE_STYLE} />

      {/* Header bar */}
      <div
        className="animate-fade-up relative flex items-center justify-between border-b border-(--brand-accent)/15 bg-(--bg-elevated)/40 px-5 py-3"
        style={{ animationDelay: "400ms" }}
      >
        <div className="flex items-center gap-2.5">
          <Trophy className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
          <span className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-(--text-primary)">
            Spring Cup Open &middot; Quarter Finals
          </span>
        </div>
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-1.5 w-1.5 animate-pulse rounded-full"
            style={{ backgroundColor: "var(--severity-success)" }}
          />
          <span className="font-display text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: "var(--severity-success)" }}>
            Live
          </span>
        </div>
      </div>

      {/* Bracket SVG — large, dramatic, fills the card */}
      <div className="relative px-5 py-6">
        <BracketSVG />
      </div>
    </div>
  );
}

/* Large bracket SVG. Uses Oxanium-uppercase team tags for esports-broadcast
 * legibility, monospace scores, drop-shadow-filtered connector polylines. */
function BracketSVG() {
  /* Layout (viewBox 0 -16 600 236):
   *   Negative y origin gives 16 units of headroom for round labels above
   *   the cards. R1 col @ x=20: two stacked match cards (y=10, y=130,
   *   w=180, h=80). Final col @ x=320: one centred match card (y=70,
   *   h=80). Champion glyph @ x=520, y=75. Connectors run R1 right edge →
   *   vertical bridge → final left edge, and final right edge → champion. */
  return (
    <svg
      className="animate-fade-up block h-auto w-full"
      style={{ animationDelay: "1000ms" }}
      viewBox="0 -16 600 236"
      role="img"
      aria-label="Tournament bracket: Apex Riders advance to face Lynx Squadron in the final"
    >
      {/* Round labels — Oxanium uppercase tracking. y=2 means baseline-top
       * sits just above the bracket cards (which start at y=10). Cards
       * shifted down 6px relative to original layout. */}
      <g fill="var(--text-tertiary)" fontSize="10" fontFamily="var(--font-display)" fontWeight="600" letterSpacing="2">
        <text x="20" y="2">QUARTER FINALS</text>
        <text x="320" y="2">FINAL</text>
        <text x="555" y="2" textAnchor="middle">CHAMPION</text>
      </g>

      {/* Connectors — drawn before cards. Drop-shadow filter gives indigo glow. */}
      <g
        fill="none"
        stroke="var(--brand-accent)"
        strokeWidth="2.2"
        strokeLinecap="round"
        opacity="0.85"
        filter="url(#indigo-glow)"
      >
        {/* Top R1 → final */}
        <polyline points="200,50 260,50 260,110 320,110" />
        {/* Bottom R1 → final */}
        <polyline points="200,170 260,170 260,110" />
        {/* Final → champion */}
        <polyline points="500,110 540,110" />
      </g>

      {/* Round 1 — top match (Apex vs Nova) */}
      <BracketMatchCard x={20} y={10} match={BRACKET_R1[0]} />
      {/* Round 1 — bottom match (Vortex vs Lynx) */}
      <BracketMatchCard x={20} y={130} match={BRACKET_R1[1]} />
      {/* Final */}
      <BracketMatchCard x={320} y={70} match={BRACKET_FINAL} highlight />

      {/* Champion glyph — crown + winner tag, indigo glow */}
      <g transform="translate(520, 75)">
        <rect
          x="0"
          y="0"
          width="70"
          height="70"
          rx="10"
          fill="color-mix(in oklch, var(--brand-accent) 18%, var(--bg-surface))"
          stroke="var(--brand-accent)"
          strokeWidth="1.6"
        />
        {/* Stylised crown — three peaks */}
        <path
          d="M 14 26 L 21 16 L 28 26 L 35 14 L 42 26 L 49 16 L 56 26 L 56 38 L 14 38 Z"
          fill="var(--brand-accent)"
          opacity="0.95"
        />
        <text
          x="35"
          y="56"
          textAnchor="middle"
          fontSize="14"
          fontFamily="var(--font-display)"
          fontWeight="700"
          fill="var(--brand-accent)"
          letterSpacing="1.5"
        >
          APX
        </text>
      </g>
    </svg>
  );
}

function BracketMatchCard({
  x,
  y,
  match,
  highlight = false,
}: {
  x: number;
  y: number;
  match: BracketMatch;
  highlight?: boolean;
}) {
  const stroke = highlight ? "var(--brand-accent)" : "var(--border-primary)";
  const fill = highlight
    ? "color-mix(in oklch, var(--brand-accent) 8%, var(--bg-surface))"
    : "var(--bg-surface)";
  return (
    <g transform={`translate(${x},${y})`}>
      <rect
        width="180"
        height="80"
        rx="8"
        fill={fill}
        stroke={stroke}
        strokeWidth={highlight ? 1.4 : 1}
      />
      {match.teams.map((team, i) => (
        <g key={team.tag + i} transform={`translate(0,${i * 40})`}>
          {/* Team tag (3-letter abbreviation) — Oxanium uppercase */}
          <text
            x="14"
            y="25"
            fontSize="14"
            fontFamily="var(--font-display)"
            fontWeight="700"
            fill={team.winner ? "var(--brand-accent)" : "var(--text-tertiary)"}
            letterSpacing="1.5"
          >
            {team.tag}
          </text>
          {/* Full team name */}
          <text
            x="50"
            y="25"
            fontSize="13"
            fontFamily="var(--font-display)"
            fontWeight={team.winner ? "600" : "400"}
            fill={team.winner ? "var(--text-primary)" : "var(--text-secondary)"}
          >
            {team.name.length > 13 ? team.name.slice(0, 13) + "…" : team.name}
          </text>
          {/* Score — monospace, right-aligned */}
          <text
            x="166"
            y="26"
            fontSize="18"
            fontFamily="var(--font-mono)"
            fontWeight="700"
            textAnchor="end"
            fill={team.winner ? "var(--brand-accent)" : "var(--text-tertiary)"}
          >
            {team.score}
          </text>
          {/* Divider between team rows */}
          {i === 0 && (
            <line x1="0" y1="40" x2="180" y2="40" stroke="var(--border-subtle)" strokeWidth="1" />
          )}
        </g>
      ))}
    </g>
  );
}

/* ─────────────────────────────────────────────────────────────────────
 * Live leaderboard card — top 5 players. #1 is highlighted with a Crown
 * + indigo glow row treatment so the eye lands on the leader before
 * scanning down. Tier badges use chart palette (Diamond cyan, Platinum
 * indigo) to colour-code rank tier at a glance.
 * ─────────────────────────────────────────────────────────────────────
 */
function LeaderboardCard() {
  return (
    <div
      className="animate-fade-up relative flex-1 overflow-hidden rounded-2xl border border-(--brand-accent)/25 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) shadow-[0_0_50px_var(--brand-glow),inset_0_1px_0_oklch(1_0_0/0.04)]"
      style={{ animationDelay: "450ms" }}
    >
      <div className="pointer-events-none absolute inset-0" style={SCAN_LINE_STYLE} />

      {/* Header bar */}
      <div
        className="animate-fade-up relative flex items-center justify-between border-b border-(--brand-accent)/15 bg-(--bg-elevated)/40 px-5 py-3"
        style={{ animationDelay: "550ms" }}
      >
        <div className="flex items-center gap-2.5">
          <Crown className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
          <span className="font-display text-[11px] font-semibold uppercase tracking-[0.2em] text-(--text-primary)">
            Global Leaderboard &middot; Week 14
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Radio className="h-3.5 w-3.5 text-(--text-tertiary)" aria-hidden="true" />
          <span className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--text-tertiary)">
            Top 5
          </span>
        </div>
      </div>

      {/* Player rows */}
      <ul className="relative px-3 py-2">
        {LEADERBOARD.map((row, i) => (
          <li
            key={row.gamertag}
            className="animate-fade-up flex items-center gap-3 rounded-lg px-3 py-2.5"
            style={{
              animationDelay: `${700 + i * 70}ms`,
              ...(row.rank === 1
                ? {
                    backgroundColor: "color-mix(in oklch, var(--brand-accent) 10%, transparent)",
                    boxShadow: "inset 0 0 0 1px color-mix(in oklch, var(--brand-accent) 25%, transparent)",
                  }
                : {}),
            }}
          >
            {/* Rank — big, Oxanium */}
            <div className="flex w-10 shrink-0 items-center gap-1.5">
              {row.rank === 1 && (
                <Crown className="h-3.5 w-3.5 text-(--brand-accent)" aria-hidden="true" />
              )}
              <span
                className="font-display text-base font-bold tabular-nums"
                style={{
                  color: row.rank === 1 ? "var(--brand-accent)" : "var(--text-primary)",
                }}
              >
                {row.rank}
              </span>
            </div>

            {/* Gamertag */}
            <span className="flex-1 truncate font-display text-sm font-semibold uppercase tracking-wider text-(--text-primary)">
              {row.gamertag}
            </span>

            {/* Tier badge */}
            <span
              className="shrink-0 rounded-full border px-2 py-0.5 font-display text-[9px] font-semibold uppercase tracking-[0.15em]"
              style={{
                color: TIER_COLOUR[row.tier],
                backgroundColor: `color-mix(in oklch, ${TIER_COLOUR[row.tier]} 10%, transparent)`,
                borderColor: `color-mix(in oklch, ${TIER_COLOUR[row.tier]} 28%, transparent)`,
              }}
            >
              {row.tier}
            </span>

            {/* Score — monospace, right-aligned */}
            <span className="w-14 shrink-0 text-right font-mono text-sm font-semibold tabular-nums text-(--text-secondary)">
              {row.score.toLocaleString("en-US")}
            </span>

            {/* Rank delta */}
            <RankDelta delta={row.delta} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/* Rank delta indicator: ▲3 (green) / ▼1 (red) / — (grey) */
function RankDelta({ delta }: { delta: number }) {
  if (delta === 0) {
    return <span className="w-9 shrink-0 text-right text-xs font-medium text-(--text-tertiary)">-</span>;
  }
  const up = delta > 0;
  const colour = up ? "var(--severity-success)" : "var(--severity-error)";
  const arrow = up ? "▲" : "▼";
  return (
    <span
      className="w-9 shrink-0 text-right font-mono text-xs font-bold tabular-nums"
      style={{ color: colour }}
    >
      {arrow}
      {Math.abs(delta)}
    </span>
  );
}
