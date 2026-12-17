/* DEMO_CONTENT
 * Player profiles dashboard for Rift. Per Rift spec: profile cards
 * with avatar, username, game tag, key stats (K/D/A or game-specific
 * metrics), rank tier badge with tier colour (Bronze / Silver / Gold
 * / Diamond / Pro); match history rows with outcome badge; radar
 * chart of stat categories.
 */
"use client";

import { useState } from "react";
import { Search, Crown, ArrowUp, ArrowDown, Minus } from "lucide-react";
import { PLAYERS, TIER_COLOUR, type Player, type Tier } from "@/lib/dashboard-data";

const TIERS: ("All" | Tier)[] = ["All", "Pro", "Diamond", "Platinum", "Gold", "Silver", "Bronze"];

export default function PlayersPage() {
  const [query, setQuery] = useState("");
  const [tier, setTier] = useState<"All" | Tier>("All");

  const filtered = PLAYERS.filter((p) => {
    if (tier !== "All" && p.tier !== tier) return false;
    if (query && !p.gamertag.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header>
        <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
          Players
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-(--text-primary) md:text-3xl">
          Player profiles
        </h1>
        <p className="text-sm text-(--text-tertiary)">
          {`${PLAYERS.length} ranked players · tier badges + radar charts + match history`}
        </p>
      </header>

      {/* Filter row */}
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search players by gamertag"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by gamertag..."
            className="w-full rounded-xl border border-white/10 bg-(--bg-surface) py-2.5 pl-10 pr-4 text-sm text-(--text-primary) placeholder:text-(--text-tertiary)"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {TIERS.map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTier(t)}
              className={`rounded-lg border px-3 py-2 font-display text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                tier === t
                  ? "border-(--brand-accent) bg-(--brand-accent)/10 text-(--brand-accent)"
                  : "border-white/10 bg-(--bg-surface) text-(--text-tertiary) hover:border-white/20"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Player grid */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p, i) => (
          <PlayerCard key={p.gamertag} player={p} index={i} />
        ))}
      </div>
    </div>
  );
}

function PlayerCard({ player: p, index }: { player: Player; index: number }) {
  return (
    <article
      className="animate-fade-up flex flex-col gap-4 rounded-2xl border border-white/8 bg-(--bg-surface) p-5 transition-colors hover:border-(--brand-accent)/40"
      style={{ animationDelay: `${index * 0.04}s` }}
    >
      {/* Top row: avatar + name + rank */}
      <div className="flex items-start gap-3">
        <div
          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-display text-sm font-bold uppercase"
          style={{
            background: `color-mix(in oklch, ${TIER_COLOUR[p.tier]} 18%, transparent)`,
            color: TIER_COLOUR[p.tier],
          }}
          aria-hidden="true"
        >
          {p.gamertag.slice(0, 2)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            {p.rank <= 3 && <Crown className="h-3 w-3 text-(--brand-accent)" aria-hidden="true" />}
            <h3 className="truncate font-display text-base font-semibold uppercase tracking-wider text-(--text-primary)">
              {p.gamertag}
            </h3>
          </div>
          <p className="truncate text-[11px] text-(--text-tertiary)">
            {p.realName} &middot; {p.team} &middot; {p.role}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <span
            className="rounded-full border px-2 py-0.5 font-display text-[9px] font-semibold uppercase tracking-[0.15em]"
            style={{
              color: TIER_COLOUR[p.tier],
              background: `color-mix(in oklch, ${TIER_COLOUR[p.tier]} 10%, transparent)`,
              borderColor: `color-mix(in oklch, ${TIER_COLOUR[p.tier]} 28%, transparent)`,
            }}
          >
            {p.tier}
          </span>
          <span className="font-mono text-[10px] text-(--text-tertiary)">#{p.rank}</span>
        </div>
      </div>

      {/* Stats row + radar */}
      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2 rounded-lg border border-white/6 bg-(--bg-deep) px-3 py-2.5">
          <div>
            <p className="font-display text-[9px] font-semibold uppercase tracking-[0.16em] text-(--text-tertiary)">
              {p.primaryStat.label}
            </p>
            <p className="font-mono text-base font-bold text-(--brand-accent)">{p.primaryStat.value}</p>
          </div>
          <div>
            <p className="font-display text-[9px] font-semibold uppercase tracking-[0.16em] text-(--text-tertiary)">
              Score
            </p>
            <p className="font-mono text-base font-bold text-(--text-primary)">{p.score.toLocaleString("en-US")}</p>
          </div>
          <div>
            <p className="font-display text-[9px] font-semibold uppercase tracking-[0.16em] text-(--text-tertiary)">
              Win rate
            </p>
            <p className="font-mono text-base font-bold text-(--text-primary)">
              {Math.round(p.winRate * 100)}%
            </p>
          </div>
        </div>
        <PlayerRadar player={p} />
      </div>

      {/* Footer: rank delta + matches */}
      <div className="flex items-center justify-between border-t border-white/6 pt-3 text-xs text-(--text-tertiary)">
        <RankDelta delta={p.delta} />
        <span>{p.matchesPlayed} matches</span>
      </div>
    </article>
  );
}

function PlayerRadar({ player }: { player: Player }) {
  /* Synthetic 5-axis radar based on player's score % */
  const seed = player.score / 3000;
  const vals = [
    Math.min(10, 6 + seed * 3 + (player.delta > 0 ? 1 : 0)),
    Math.min(10, 5 + seed * 2.5),
    Math.min(10, 5.5 + seed * 3),
    Math.min(10, 5 + seed * 2),
    Math.min(10, 6 + seed * 2),
  ];
  function pointsForValues(vs: number[]): string {
    const cx = 70, cy = 60, r = 50;
    return vs
      .map((v, i) => {
        const angle = -Math.PI / 2 + (i * 2 * Math.PI) / vs.length;
        const dist = (v / 10) * r;
        return `${(cx + dist * Math.cos(angle)).toFixed(1)},${(cy + dist * Math.sin(angle)).toFixed(1)}`;
      })
      .join(" ");
  }
  return (
    <svg viewBox="0 0 140 120" className="block h-auto w-full max-w-[140px]" role="img" aria-label="Player skill radar">
      {[0.4, 0.7, 1.0].map((scale, i) => {
        const ringPoints = [0, 1, 2, 3, 4]
          .map((idx) => {
            const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / 5;
            const cx = 70, cy = 60, r = 50 * scale;
            return `${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`;
          })
          .join(" ");
        return <polygon key={i} points={ringPoints} fill="none" stroke="var(--radar-grid)" strokeWidth="1" />;
      })}
      <polygon points={pointsForValues(vals)} fill="var(--brand-accent)" fillOpacity="0.25" stroke="var(--brand-accent)" strokeWidth="1.5" />
    </svg>
  );
}

function RankDelta({ delta }: { delta: number }) {
  if (delta === 0) {
    return (
      <span className="flex items-center gap-1 text-(--text-tertiary)">
        <Minus className="h-3 w-3" aria-hidden="true" /> No change
      </span>
    );
  }
  const up = delta > 0;
  const colour = up ? "var(--severity-success)" : "var(--severity-error)";
  return (
    <span className="flex items-center gap-1 font-mono font-semibold" style={{ color: colour }}>
      {up ? <ArrowUp className="h-3 w-3" aria-hidden="true" /> : <ArrowDown className="h-3 w-3" aria-hidden="true" />}
      {Math.abs(delta)} {up ? "up" : "down"}
    </span>
  );
}
