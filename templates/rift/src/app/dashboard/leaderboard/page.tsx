/* DEMO_CONTENT
 * Global leaderboard for Rift. Per Rift spec: animated ranking table:
 * position, player or team name, score/ELO, rank delta indicator
 * (▲N green / ▼N red), games played, win rate; tier badge column;
 * top-3 podium highlight with gold/silver/bronze treatment; search.
 */
"use client";

import { useState } from "react";
import { Search, Crown, Medal, ArrowUp, ArrowDown, Minus } from "lucide-react";
import { PLAYERS, TIER_COLOUR } from "@/lib/dashboard-data";
import { useCountUp } from "@/hooks/use-count-up";

export default function LeaderboardPage() {
  const [query, setQuery] = useState("");

  const podium = PLAYERS.slice(0, 3);
  const rest = PLAYERS.slice(3);
  const filteredRest = rest.filter((p) => !query || p.gamertag.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header>
        <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
          Leaderboard
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-(--text-primary) md:text-3xl">
          Global rankings &middot; Week 14
        </h1>
        <p className="text-sm text-(--text-tertiary)">
          {`${PLAYERS.length} ranked players · updated every match`}
        </p>
      </header>

      {/* Podium — top 3. The strict-mode optional-index check forces us to
       * narrow before passing into the card; the leaderboard ships with at
       * least 3 players so this branch is the only path that renders. */}
      {podium[0] && podium[1] && podium[2] && (
        <section className="grid gap-3 md:grid-cols-3 md:gap-4" aria-label="Top three players">
          {/* Reordered visually: 2nd, 1st, 3rd for podium effect on md+. */}
          <PodiumCard player={podium[1]} place={2} index={0} />
          <PodiumCard player={podium[0]} place={1} highlight index={1} />
          <PodiumCard player={podium[2]} place={3} index={2} />
        </section>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" aria-hidden="true" />
        <input
          type="search"
          aria-label="Search players (ranks 4-10)"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search ranks 4-10..."
          className="w-full rounded-xl border border-white/10 bg-(--bg-surface) py-2.5 pl-10 pr-4 text-sm text-(--text-primary) placeholder:text-(--text-tertiary)"
        />
      </div>

      {/* Ranking table — desktop */}
      <div className="hidden overflow-hidden rounded-2xl border border-white/8 bg-(--bg-surface) md:block">
        <table className="w-full">
          <thead>
            <tr className="border-b border-white/8 text-left">
              {["Rank", "Player", "Team", "Tier", "Score", "Δ", "Matches", "Win rate"].map((h) => (
                <th
                  key={h}
                  className="px-4 py-3 font-display text-[10px] font-semibold uppercase tracking-[0.18em] text-(--text-tertiary)"
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredRest.map((p, i) => (
              <tr
                key={p.gamertag}
                className={`animate-fade-up border-b border-white/5 last:border-0 transition-colors hover:bg-(--brand-accent)/5 ${
                  i % 2 === 0 ? "bg-transparent" : "bg-white/[0.015]"
                }`}
                style={{ animationDelay: `${0.15 + i * 0.04}s` }}
              >
                <td className="px-4 py-3 font-mono text-sm font-bold tabular-nums text-(--text-primary)">
                  #{p.rank}
                </td>
                <td className="px-4 py-3">
                  <span className="font-display text-sm font-semibold uppercase tracking-wider text-(--text-primary)">
                    {p.gamertag}
                  </span>
                </td>
                <td className="px-4 py-3 text-xs text-(--text-tertiary)">{p.team}</td>
                <td className="px-4 py-3">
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
                </td>
                <td className="px-4 py-3 font-mono text-sm font-bold tabular-nums text-(--text-primary)">
                  {p.score.toLocaleString("en-US")}
                </td>
                <td className="px-4 py-3">
                  <RankDelta delta={p.delta} />
                </td>
                <td className="px-4 py-3 font-mono text-xs text-(--text-secondary)">{p.matchesPlayed}</td>
                <td className="px-4 py-3 font-mono text-xs text-(--text-secondary)">
                  {Math.round(p.winRate * 100)}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile card list */}
      <div className="flex flex-col gap-2 md:hidden">
        {filteredRest.map((p, i) => (
          <div
            key={p.gamertag}
            className="animate-fade-up flex items-center gap-3 rounded-xl border border-white/8 bg-(--bg-surface) p-3"
            style={{ animationDelay: `${0.15 + i * 0.04}s` }}
          >
            <span className="font-mono text-sm font-bold tabular-nums text-(--brand-accent)">#{p.rank}</span>
            <div className="min-w-0 flex-1">
              <p className="truncate font-display text-sm font-semibold uppercase tracking-wider text-(--text-primary)">
                {p.gamertag}
              </p>
              <p className="text-[11px] text-(--text-tertiary)">{p.team} · {p.tier}</p>
            </div>
            <span className="font-mono text-sm font-bold tabular-nums text-(--text-primary)">{p.score}</span>
            <RankDelta delta={p.delta} />
          </div>
        ))}
      </div>
    </div>
  );
}

function PodiumCard({ player: p, place, highlight = false, index = 0 }: { player: typeof PLAYERS[number]; place: number; highlight?: boolean; index?: number }) {
  const ICON = place === 1 ? Crown : Medal;
  const placeLabel = place === 1 ? "Champion" : place === 2 ? "2nd Place" : "3rd Place";
  return (
    <article
      className={`animate-fade-up relative flex flex-col items-center gap-3 overflow-hidden rounded-2xl border bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-6 text-center ${
        highlight
          ? "border-(--brand-accent)/40 shadow-[0_0_50px_var(--brand-glow)] md:py-9"
          : "border-white/8"
      }`}
      style={{ animationDelay: `${index * 0.05}s` }}
    >
      {highlight && (
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, transparent 0px, transparent 3px, color-mix(in oklch, var(--brand-accent) 3%, transparent) 3px, color-mix(in oklch, var(--brand-accent) 3%, transparent) 4px)",
          }}
          aria-hidden="true"
        />
      )}
      <div className="relative z-10 flex w-full flex-col items-center gap-3">
        <div className="flex items-center gap-1.5">
          <ICON
            className={`h-4 w-4 ${highlight ? "text-(--brand-accent)" : "text-(--text-tertiary)"}`}
            aria-hidden="true"
          />
          <span
            className={`font-display text-[10px] font-semibold uppercase tracking-[0.2em] ${
              highlight ? "text-(--brand-accent)" : "text-(--text-tertiary)"
            }`}
          >
            {placeLabel}
          </span>
        </div>

        <div
          className={`flex items-center justify-center rounded-full font-display font-bold uppercase ${
            highlight ? "h-20 w-20 text-2xl" : "h-16 w-16 text-xl"
          }`}
          style={{
            background: `color-mix(in oklch, ${TIER_COLOUR[p.tier]} 22%, transparent)`,
            color: TIER_COLOUR[p.tier],
          }}
          aria-hidden="true"
        >
          {p.gamertag.slice(0, 2)}
        </div>

        <div>
          <h3 className="font-display text-lg font-semibold uppercase tracking-wider text-(--text-primary)">
            {p.gamertag}
          </h3>
          <p className="text-[11px] text-(--text-tertiary)">{p.team} · {p.role}</p>
        </div>

        <div className="flex items-center gap-3 text-xs">
          <PodiumScore score={p.score} />
          <span className="text-(--text-tertiary)">·</span>
          <RankDelta delta={p.delta} />
        </div>
      </div>
    </article>
  );
}

/* Animated podium score. Extracted as its own component because the
 * react-hooks/refs lint rule mis-flags `useCountUp().ref` access inside
 * the PodiumCard body (the rule's heuristic catches some patterns and
 * misses others); a tiny dedicated component is the canonical
 * workaround in this kit (mirrors `src/components/ui/team-count.tsx`). */
function PodiumScore({ score }: { score: number }) {
  const count = useCountUp({ end: score });
  return (
    <span ref={count.ref} className="font-mono font-bold text-(--brand-accent)">
      {count.formattedValue}
    </span>
  );
}

function RankDelta({ delta }: { delta: number }) {
  if (delta === 0) {
    return (
      <span className="inline-flex items-center gap-1 text-(--text-tertiary)">
        <Minus className="h-3 w-3" aria-hidden="true" /> 0
      </span>
    );
  }
  const up = delta > 0;
  const colour = up ? "var(--severity-success)" : "var(--severity-error)";
  return (
    <span className="inline-flex items-center gap-1 font-mono font-semibold" style={{ color: colour }}>
      {up ? <ArrowUp className="h-3 w-3" aria-hidden="true" /> : <ArrowDown className="h-3 w-3" aria-hidden="true" />}
      {Math.abs(delta)}
    </span>
  );
}
