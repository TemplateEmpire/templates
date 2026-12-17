/* DEMO_CONTENT
 * Homepage tease of the dashboard surface. 3 static panes — leaderboard
 * top-3, bracket sketch, prize-pool roll-up — built from slices of
 * `dashboard-data.ts` so figures stay internally consistent with the
 * full dashboard pages. Server Component on purpose: no client state,
 * no cursor tracking — keeps below-fold lazy-load cheap.
 *
 * CTA gating mirrors the canonical `IS_DEMO` pattern used in
 * `login/page.tsx`. In the demo build the CTA deep-links to the live
 * `/dashboard/` so prospects can walk the surface; in production builds it
 * routes to `/contact/` for a sales-led walkthrough.
 */
import Link from "next/link";
import { ArrowRight, Crown, Swords, Trophy } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { PLAYERS, TOURNAMENTS } from "@/lib/dashboard-data";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/** Top 3 players for the leaderboard pane. */
const TOP_3 = PLAYERS.slice(0, 3);

/** Two live tournaments for the bracket pane. */
const LIVE_BRACKETS = TOURNAMENTS.filter((t) => t.status === "live").slice(0, 2);

/** Sum the live + upcoming prize pools (strip `$` and `,`) for the roll-up. */
const PRIZE_POOL_TOTAL = TOURNAMENTS
  .filter((t) => t.status === "live" || t.status === "upcoming")
  .reduce((sum, t) => sum + Number(t.prizePool.replace(/[$,]/g, "")), 0);

const PRIZE_POOL_FORMATTED = `$${(PRIZE_POOL_TOTAL / 1000).toFixed(0)}K`;

function LeaderboardPane() {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-(--brand-accent)/15 bg-(--bg-surface) p-5 shadow-[inset_0_1px_0_oklch(1_0_0/0.04)]">
      <div className="mb-4 flex items-center gap-2">
        <Trophy className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
        <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
          Leaderboard · Top 3
        </p>
      </div>

      <ol className="flex flex-1 flex-col gap-2.5">
        {TOP_3.map((player) => {
          const isFirst = player.rank === 1;
          return (
            <li
              key={player.gamertag}
              className={`flex items-center gap-3 rounded-xl border px-3 py-2.5 ${
                isFirst
                  ? "border-(--brand-accent)/40 bg-(--brand-accent)/5"
                  : "border-white/8 bg-(--bg-deep)/40"
              }`}
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-(--bg-deep) font-display text-xs font-bold tabular-nums text-(--text-primary)">
                {isFirst ? <Crown className="h-3.5 w-3.5 text-(--brand-accent)" aria-hidden="true" /> : player.rank}
              </span>
              <div className="min-w-0 flex-1">
                <div className="truncate font-display text-sm font-semibold text-(--text-primary)">
                  {player.gamertag}
                </div>
                <div className="truncate text-[11px] text-(--text-tertiary)">
                  {player.team} · {player.primaryStat.label} {player.primaryStat.value}
                </div>
              </div>
              <span className="font-display text-sm font-bold tabular-nums text-(--brand-accent-text)">
                {player.score.toLocaleString("en-US")}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function BracketPane() {
  return (
    <div className="flex h-full flex-col rounded-2xl border border-(--brand-accent)/15 bg-(--bg-surface) p-5 shadow-[inset_0_1px_0_oklch(1_0_0/0.04)]">
      <div className="mb-4 flex items-center gap-2">
        <Swords className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
        <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
          Live brackets
        </p>
      </div>

      <ul className="flex flex-1 flex-col gap-3">
        {LIVE_BRACKETS.map((t) => (
          <li
            key={t.id}
            className="rounded-xl border border-white/8 bg-(--bg-deep)/40 p-3"
          >
            <div className="mb-2 flex items-center justify-between gap-2">
              <span className="truncate font-display text-sm font-semibold text-(--text-primary)">
                {t.name}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-(--severity-error)/15 px-2 py-0.5 font-display text-[9px] font-semibold uppercase tracking-[0.18em] text-(--severity-error)">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-(--severity-error)" aria-hidden="true" />
                Live
              </span>
            </div>
            <div className="mb-2 text-[11px] text-(--text-tertiary)">{t.game} · {t.format}</div>
            <div className="text-[11px] text-(--text-secondary)">{t.detail}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}

function PrizePoolPane() {
  return (
    <div className="relative flex h-full flex-col overflow-hidden rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-5 shadow-[inset_0_1px_0_oklch(1_0_0/0.04)]">
      <div
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-(--brand-accent) opacity-[0.12] blur-3xl"
        aria-hidden="true"
      />
      <div className="mb-4 flex items-center gap-2">
        <Trophy className="h-4 w-4 text-(--brand-accent)" aria-hidden="true" />
        <p className="font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
          Prize pool · in play
        </p>
      </div>

      <div className="flex-1">
        <div className="font-display text-5xl font-bold tracking-tight tabular-nums text-(--text-primary)">
          {PRIZE_POOL_FORMATTED}
        </div>
        <p className="mt-2 text-xs text-(--text-tertiary)">
          Across {LIVE_BRACKETS.length} live and {TOURNAMENTS.filter((t) => t.status === "upcoming").length} upcoming events
        </p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 border-t border-white/8 pt-4">
        <div>
          <div className="font-display text-lg font-bold tabular-nums text-(--text-primary)">
            {TOURNAMENTS.filter((t) => t.status === "live").length}
          </div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-(--text-tertiary)">Live now</div>
        </div>
        <div>
          <div className="font-display text-lg font-bold tabular-nums text-(--text-primary)">
            {TOURNAMENTS.filter((t) => t.status === "upcoming").length}
          </div>
          <div className="text-[10px] uppercase tracking-[0.18em] text-(--text-tertiary)">Upcoming</div>
        </div>
      </div>
    </div>
  );
}

export function DashboardPreview() {
  const ctaHref = IS_DEMO ? "/dashboard/" : "/contact/";
  const ctaLabel = IS_DEMO ? "Open live dashboard" : "Book a demo";

  return (
    <section className="page-section relative px-6" style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}>
      <div className="mx-auto max-w-7xl">
        <RevealOnScroll variant="fade-up" as="div" className="mb-12 max-w-2xl text-center md:mx-auto">
          <p className="mb-4 font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
            Operator dashboard
          </p>
          <h2
            className="mb-4 font-display font-semibold tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(2rem, 3vw + 0.75rem, 3.25rem)", lineHeight: "1.05" }}
          >
            Run the entire circuit from one console.
          </h2>
          <p className="text-(--text-secondary) leading-relaxed">
            Leaderboards, brackets, and prize-pool roll-ups update live. No rebuilding the
            standings spreadsheet between matches.
          </p>
        </RevealOnScroll>

        <div className="grid gap-5 md:grid-cols-3 lg:gap-6">
          <RevealOnScroll variant="fade-up" delayMs={180}>
            <LeaderboardPane />
          </RevealOnScroll>
          <RevealOnScroll variant="fade-up" delayMs={260}>
            <BracketPane />
          </RevealOnScroll>
          <RevealOnScroll variant="fade-up" delayMs={340}>
            <PrizePoolPane />
          </RevealOnScroll>
        </div>

        <RevealOnScroll variant="fade-up" delayMs={500} as="div" className="mt-10 text-center">
          <Link
            href={ctaHref}
            className="inline-flex items-center gap-1.5 font-display text-sm font-semibold uppercase tracking-[0.18em] text-(--brand-accent-text) transition-colors hover:text-(--brand-accent)"
          >
            {ctaLabel}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </RevealOnScroll>
      </div>
    </section>
  );
}
