/* DEMO_CONTENT
 * /games page — Rift-unique route. Card grid of supported
 * game titles with genre tags, player-count formats (1v1, 5v5, Battle
 * Royale), and stat-schema descriptions per game. All game titles below
 * are FICTIONAL placeholders chosen to avoid trademark conflict with
 * real esports titles. Replace with the games your platform actually
 * supports before publishing.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { ArrowRight, Crosshair, Target, Sword, Car, Brain, Trophy, Gamepad2, Zap, Sparkles } from "lucide-react";

export const metadata: Metadata = {
  title: "Supported games",
  description:
    "Run brackets for FPS, MOBA, fighting, racing, and more. Pre-built stat schemas for each genre, customisable per tournament.",
};

type Game = {
  title: string;
  genre: string;
  format: string;
  blurb: string;
  stats: string[];
  /** Lucide icon component */
  icon: typeof Crosshair;
};

const GAMES: readonly Game[] = [
  {
    title: "Crosshair Protocol",
    genre: "Tactical FPS",
    format: "5v5 · Best of 3",
    blurb: "Round-based tactical shooter with bomb defuse and hostage modes. Map veto + side switch ship in the bracket flow.",
    stats: ["K/D/A", "Headshot %", "First-blood rate", "Plant/defuse count", "Clutch %"],
    icon: Crosshair,
  },
  {
    title: "Vector Arena",
    genre: "Hero Shooter",
    format: "6v6 · Single round",
    blurb: "Class-based shooter with role-locked hero rosters. Per-class stat schemas and pick/ban frequency analytics.",
    stats: ["Eliminations", "Damage / 10min", "Healing done", "Ult charge rate", "Pick/ban frequency"],
    icon: Target,
  },
  {
    title: "Aether Ascendant",
    genre: "MOBA · 5v5",
    format: "5v5 · Single match",
    blurb: "Lane-based MOBA with 80+ champions. Draft phase tracking, gold + XP curves, and vision score per support player.",
    stats: ["KDA", "CS / minute", "Gold lead @ 15", "Vision score", "Damage to objectives"],
    icon: Brain,
  },
  {
    title: "Fracture Royale",
    genre: "Battle Royale",
    format: "Squad of 4 · Multi-match",
    blurb: "100-player drop. Tournament scoring weights placement + eliminations across multi-game series.",
    stats: ["Placement points", "Eliminations", "Survival time", "Damage dealt", "Squad wipes"],
    icon: Zap,
  },
  {
    title: "Bladelords",
    genre: "Fighting",
    format: "1v1 · Best of 5",
    blurb: "Frame-perfect 2D fighter with double-elim brackets standard. Move-list tracking and combo damage tallies.",
    stats: ["Round wins", "Damage per round", "Special-move accuracy", "Counter-hit rate", "Comeback %"],
    icon: Sword,
  },
  {
    title: "Apex Circuit",
    genre: "Racing Sim",
    format: "Grid of 24 · Multi-stage",
    blurb: "Realistic racing sim with telemetry capture. Series scoring across qualifying + race + endurance stages.",
    stats: ["Pole position", "Race wins", "Fastest lap", "Average finish", "DNF rate"],
    icon: Car,
  },
  {
    title: "Tactical Decks",
    genre: "Card Game",
    format: "1v1 · Best of 5",
    blurb: "Competitive deck-builder with per-card win-rate analytics. Public deck registration before each match.",
    stats: ["Match win rate", "Average mulligan", "Concession rate", "Avg game length", "Deck variety"],
    icon: Sparkles,
  },
  {
    title: "Custom Format",
    genre: "Bring your own",
    format: "Any size · Any format",
    blurb: "Author your own per-game stat schema in JSON. Define metric names, units, and aggregation rules; Rift handles the rest.",
    stats: ["Custom metric 1", "Custom metric 2", "Custom metric 3", "Custom metric n", "JSON schema editor"],
    icon: Gamepad2,
  },
];

export default function GamesPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-clip bg-(--bg-deep)">
      <Navbar />

      <section className="relative px-6 pt-32 pb-12">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-4 font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
            Supported games
          </p>
          <h1
            className="mb-5 font-display font-semibold uppercase tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(2.25rem, 4vw + 0.5rem, 4rem)", lineHeight: "1.05" }}
          >
            Pre-built schemas. Custom-built when you need it.
          </h1>
          <p className="mx-auto max-w-2xl text-(--text-secondary) leading-relaxed md:text-lg">
            Rift ships stat schemas for the most common esports formats. Need something custom?
            Author your own metric set in JSON and we&apos;ll surface it in the player profile,
            radar chart, and analytics view.
          </p>
        </div>
      </section>

      <section className="relative px-6 pb-24">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3 lg:gap-6">
            {GAMES.map(({ title, genre, format, blurb, stats, icon: Icon }) => (
              <article
                key={title}
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-6 transition-colors hover:border-(--brand-accent)/35"
              >
                <div
                  className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-(--brand-accent) opacity-[0.06] blur-3xl transition-opacity group-hover:opacity-[0.14]"
                  aria-hidden="true"
                />

                <div className="relative z-10 flex flex-1 flex-col">
                  <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-(--brand-accent)/25 bg-(--brand-accent)/10">
                    <Icon className="h-5 w-5 text-(--brand-accent)" aria-hidden="true" />
                  </div>

                  <p className="mb-1.5 font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-(--brand-accent-text)">
                    {genre}
                  </p>
                  <h3 className="mb-2 font-display text-xl font-semibold text-(--text-primary)">
                    {title}
                  </h3>
                  <p className="mb-3 font-mono text-xs text-(--text-tertiary)">{format}</p>
                  <p className="mb-5 text-sm leading-relaxed text-(--text-secondary)">{blurb}</p>

                  <div className="mt-auto flex flex-wrap gap-1.5">
                    {stats.map((s) => (
                      <span
                        key={s}
                        className="rounded-full border border-(--brand-accent)/15 bg-(--bg-deep) px-2 py-0.5 font-mono text-[10px] text-(--text-secondary)"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 py-16">
        <div className="mx-auto max-w-3xl rounded-2xl border border-(--brand-accent)/30 bg-gradient-to-r from-(--brand-accent)/10 via-(--bg-surface) to-(--bg-surface) p-10 text-center">
          <Trophy className="mx-auto mb-4 h-8 w-8 text-(--brand-accent)" aria-hidden="true" />
          <h3 className="mb-2 font-display text-2xl font-semibold">Don&apos;t see your game?</h3>
          <p className="mb-6 text-muted-foreground">
            Custom stat schemas are a 5-minute job in the Pro League editor. Or talk to us: we
            ship new game schemas with every release.
          </p>
          <Link
            href="/contact/"
            className="inline-flex items-center gap-2 rounded-xl bg-(--brand-accent) px-6 py-3 font-display text-sm font-semibold uppercase tracking-[0.16em] text-(--bg-deep) transition-opacity hover:opacity-90"
          >
            Request a game
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}
