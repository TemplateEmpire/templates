/* DEMO_CONTENT
 * /features deep-dive page for Rift Gaming/Esports kit. Replace
 * feature copy, screenshots, and integration partner names with your
 * own before publishing. Mirrors the 5 pillars from the home page
 * Features section but expands each into a full alternating-layout
 * panel (left/right text + visual).
 */
import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  FeatureSection,
  TournamentBracketVisual,
  RosterTableVisual,
  MatchTrackerVisual,
  PlayerStatsVisual,
  StreamHubVisual,
} from "@/components/sections/features-detail";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Brackets, rosters, live match tracking, player stats, and stream integration. Every layer of competitive gaming, in one platform.",
};

const FEATURES = [
  {
    eyebrow: "Tournament Engine",
    title: "Bracket trees, built for the broadcast.",
    body: "Run any format your circuit needs. Single-elim for knockout cups, double-elim with losers' brackets for majors, round-robin for groups, and Swiss for open-entry events. Drag-and-drop seeding, live score input per match, and a one-click bracket share link that organisers paste into Discord and casters embed in their stream overlay.",
    bullets: [
      "Single + double-elim, round-robin, Swiss",
      "Drag-and-drop seed editor",
      "Live score input per match",
      "Public bracket share link",
      "Caster overlay assets included",
    ],
    visual: <TournamentBracketVisual />,
    flip: false,
  },
  {
    eyebrow: "Roster Management",
    title: "Teams, players, and substitutes: handled.",
    body: "Track active rosters, ELO ratings, and head-to-head records across every tournament you've run. Manage substitutes, role assignments per game, and per-tournament line-ups. Players join via Discord-linked profiles so identity stays consistent across leagues, scrim circuits, and majors.",
    bullets: [
      "Active roster + bench substitutes",
      "Per-game role assignments",
      "ELO + win/loss + head-to-head",
      "Discord-linked player profiles",
      "Team logo + colour theming",
    ],
    visual: <RosterTableVisual />,
    flip: true,
  },
  {
    eyebrow: "Live Match Tracking",
    title: "Live, upcoming, completed: one queue.",
    body: "Tabbed match feed with pulsing live indicators, score-input forms, and replay links on completed matches. Map and game-mode metadata feed straight into the analytics view, so the data your casters and statisticians need is captured automatically while the match runs.",
    bullets: [
      "Live / upcoming / completed tabs",
      "Pulsing live indicator per match",
      "Score input + dispute flag",
      "Replay link on completed matches",
      "Map / mode / round metadata",
    ],
    visual: <MatchTrackerVisual />,
    flip: false,
  },
  {
    eyebrow: "Player Stats",
    title: "K/D, win-rate, and tier badges.",
    body: "Per-player profile cards with game-specific stat schemas. Pick the metrics that matter (K/D/A for shooters, CS/min for MOBAs, headshot % for tac-FPS, healing done for support roles). Bronze through Pro tier badges with rank-delta indicators, plus a radar chart that lets coaches and recruiters compare across categories at a glance.",
    bullets: [
      "Custom per-game stat schemas",
      "Bronze → Silver → Gold → Platinum → Diamond → Pro tiers",
      "Rank-delta indicators (▲ ▼)",
      "Radar chart for cross-category compare",
      "Match history with outcome badges",
    ],
    visual: <PlayerStatsVisual />,
    flip: true,
  },
  {
    eyebrow: "Stream Hub",
    title: "Twitch, YouTube, Kick: embedded.",
    body: "Pull live streams onto the platform with viewer-count badges and pulsing live indicators. Schedule upcoming streams, archive VODs to a searchable grid keyed by tournament and team, and bring caster commentary, the bracket, and the leaderboard into a single broadcast surface.",
    bullets: [
      "Live stream embed (Twitch / YouTube / Kick)",
      "Viewer-count badge + live pulse",
      "Upcoming stream schedule",
      "VOD archive grid (search + filter)",
      "Caster overlay output (Pro League)",
    ],
    visual: <StreamHubVisual />,
    flip: false,
  },
];

export default function FeaturesPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-clip bg-(--bg-deep)">
      <Navbar />

      <section className="relative px-6 pt-32 pb-12">
        <div className="mx-auto max-w-4xl text-center">
          <p className="mb-4 font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
            Platform features
          </p>
          <h1
            className="mb-5 font-display font-semibold uppercase tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(2.25rem, 4vw + 0.5rem, 4rem)", lineHeight: "1.05" }}
          >
            Every layer of competitive gaming.
          </h1>
          <p className="mx-auto max-w-2xl text-(--text-secondary) leading-relaxed md:text-lg">
            Five pillars. One platform. Built for organisers, players, and pro leagues, from local LAN to championship circuit.
          </p>
        </div>
      </section>

      {FEATURES.map((feature, i) => (
        <FeatureSection key={feature.title} {...feature} index={i} />
      ))}

      <Footer />
    </main>
  );
}
