/* DEMO_CONTENT
 * Teams directory dashboard for Rift. Per Rift spec: card grid with
 * team logo/acronym chip, game tag, active roster count, win/loss,
 * overall ELO / rank badge; "View roster" expand; search and filter
 * by game.
 */
"use client";

import { useMemo, useState } from "react";
import { Users, Search, Plus, Trophy } from "lucide-react";
import { TEAMS, TIER_COLOUR } from "@/lib/dashboard-data";

export default function TeamsPage() {
  const [query, setQuery] = useState("");
  const [game, setGame] = useState<string>("All");

  const games = useMemo(
    () => ["All", ...Array.from(new Set(TEAMS.map((t) => t.game)))],
    [],
  );

  const filtered = TEAMS.filter((t) => {
    if (game !== "All" && t.game !== game) return false;
    if (query && !t.name.toLowerCase().includes(query.toLowerCase()) && !t.tag.toLowerCase().includes(query.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-6">
      <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
            Teams
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-(--text-primary) md:text-3xl">
            Team directory
          </h1>
          <p className="text-sm text-(--text-tertiary)">
            {`${TEAMS.length} teams across ${games.length - 1} games · sorted by ELO`}
          </p>
        </div>
        <button
          type="button"
          className="inline-flex items-center gap-2 rounded-xl bg-(--brand-accent) px-4 py-2.5 font-display text-xs font-semibold uppercase tracking-[0.16em] text-(--bg-deep) transition-opacity hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Register team
        </button>
      </header>

      {/* Filter row */}
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <Search className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search teams by name or tag..."
            aria-label="Search teams by name or tag"
            className="w-full rounded-xl border border-white/10 bg-(--bg-surface) py-2.5 pl-10 pr-4 text-sm text-(--text-primary) placeholder:text-(--text-tertiary)"
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {games.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setGame(g)}
              className={`rounded-lg border px-3 py-2 font-display text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors ${
                game === g
                  ? "border-(--brand-accent) bg-(--brand-accent)/10 text-(--brand-accent)"
                  : "border-white/10 bg-(--bg-surface) text-(--text-tertiary) hover:border-white/20"
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Team card grid */}
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.map((t, i) => {
          const totalGames = t.wins + t.losses;
          const winRate = totalGames > 0 ? Math.round((t.wins / totalGames) * 100) : 0;
          return (
            <article
              key={t.tag}
              className="group animate-fade-up flex flex-col gap-3 rounded-2xl border border-white/8 bg-(--bg-surface) p-5 transition-colors hover:border-(--brand-accent)/40"
              style={{ animationDelay: `${i * 0.04}s` }}
            >
              {/* Logo + tag + tier */}
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-(--brand-accent)/30 bg-(--brand-accent)/10">
                  <span className="font-display text-xs font-bold tracking-wider text-(--brand-accent)">
                    {t.tag}
                  </span>
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-display text-base font-semibold text-(--text-primary)">{t.name}</h3>
                  <p className="truncate text-[11px] text-(--text-tertiary)">{t.game}</p>
                </div>
                <span
                  className="shrink-0 rounded-full border px-2 py-0.5 font-display text-[9px] font-semibold uppercase tracking-[0.15em]"
                  style={{
                    color: TIER_COLOUR[t.tier],
                    background: `color-mix(in oklch, ${TIER_COLOUR[t.tier]} 10%, transparent)`,
                    borderColor: `color-mix(in oklch, ${TIER_COLOUR[t.tier]} 28%, transparent)`,
                  }}
                >
                  {t.tier}
                </span>
              </div>

              {/* Stats row */}
              <div className="grid grid-cols-3 gap-2 border-y border-white/6 py-3">
                <div>
                  <p className="font-display text-[9px] font-semibold uppercase tracking-[0.16em] text-(--text-tertiary)">
                    Roster
                  </p>
                  <p className="font-mono text-sm font-bold text-(--text-primary)">{t.rosterCount}</p>
                </div>
                <div>
                  <p className="font-display text-[9px] font-semibold uppercase tracking-[0.16em] text-(--text-tertiary)">
                    W / L
                  </p>
                  <p className="font-mono text-sm font-bold text-(--text-primary)">
                    {t.wins}-{t.losses}
                  </p>
                </div>
                <div>
                  <p className="font-display text-[9px] font-semibold uppercase tracking-[0.16em] text-(--text-tertiary)">
                    ELO
                  </p>
                  <p className="font-mono text-sm font-bold text-(--brand-accent)">{t.elo}</p>
                </div>
              </div>

              {/* Footer row — win rate + last match */}
              <div className="flex items-center justify-between text-xs text-(--text-tertiary)">
                <span className="flex items-center gap-1.5">
                  <Trophy className="h-3 w-3" aria-hidden="true" />
                  {winRate}% win rate
                </span>
                <span>{t.lastMatch}</span>
              </div>

              <button
                type="button"
                className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg border border-(--brand-accent)/20 px-3 py-2 font-display text-[10px] font-semibold uppercase tracking-[0.16em] text-(--brand-accent-text) transition-colors hover:bg-(--brand-accent)/10"
              >
                <Users className="h-3 w-3" aria-hidden="true" /> View roster
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}
