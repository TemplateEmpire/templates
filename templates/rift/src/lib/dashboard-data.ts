/* DEMO_CONTENT
 * Shared mock data for the Rift Gaming/Esports dashboard pages.
 * All teams, players, tournaments, and matches below are FICTIONAL —
 * never ship real esports orgs, gamertags, or league names without
 * written permission. Replace these arrays with real data feeds, or
 * connect them to your tournament back end via SITE_CONFIG.api.baseUrl.
 *
 * Single source of truth so the home hero, dashboard pages, and any
 * future surfaces (mobile / Vanilla / Astro variants) stay consistent.
 */

export type Tier = "Bronze" | "Silver" | "Gold" | "Platinum" | "Diamond" | "Pro";

export const TIER_COLOUR: Record<Tier, string> = {
  Bronze:   "var(--severity-warning)",
  Silver:   "var(--text-secondary)",
  Gold:     "var(--severity-warning)",
  Platinum: "var(--chart-1)",
  Diamond:  "var(--chart-2)",
  Pro:      "var(--brand-accent)",
};

export interface Team {
  tag: string;
  name: string;
  game: string;
  rosterCount: number;
  wins: number;
  losses: number;
  elo: number;
  tier: Tier;
  /** ISO date or relative for last match */
  lastMatch: string;
}

export const TEAMS: readonly Team[] = [
  { tag: "APX", name: "Apex Riders",     game: "Crosshair Protocol", rosterCount: 5, wins: 42, losses: 12, elo: 2847, tier: "Diamond",  lastMatch: "2 hours ago" },
  { tag: "LNX", name: "Lynx Squadron",   game: "Crosshair Protocol", rosterCount: 5, wins: 38, losses: 14, elo: 2791, tier: "Diamond",  lastMatch: "5 hours ago" },
  { tag: "ZNL", name: "Zenith League",   game: "Aether Ascendant",   rosterCount: 5, wins: 35, losses: 18, elo: 2712, tier: "Platinum", lastMatch: "yesterday" },
  { tag: "ARC", name: "Arcane Circuit",  game: "Aether Ascendant",   rosterCount: 5, wins: 32, losses: 19, elo: 2655, tier: "Platinum", lastMatch: "yesterday" },
  { tag: "PHX", name: "Phoenix Strike",  game: "Vector Arena",       rosterCount: 6, wins: 28, losses: 22, elo: 2478, tier: "Gold",     lastMatch: "2 days ago" },
  { tag: "MTH", name: "Mythos Crew",     game: "Vector Arena",       rosterCount: 6, wins: 26, losses: 24, elo: 2421, tier: "Gold",     lastMatch: "3 days ago" },
  { tag: "NVA", name: "Nova Esports",    game: "Crosshair Protocol", rosterCount: 5, wins: 24, losses: 21, elo: 2389, tier: "Gold",     lastMatch: "3 days ago" },
  { tag: "VTX", name: "Vortex Gaming",   game: "Fracture Royale",    rosterCount: 4, wins: 18, losses: 19, elo: 2120, tier: "Silver",   lastMatch: "5 days ago" },
];

export interface Player {
  gamertag: string;
  realName: string;
  team: string;
  game: string;
  role: string;
  rank: number;
  delta: number;
  score: number;
  tier: Tier;
  /** primary stat for compact views, e.g. 1.42 K/D */
  primaryStat: { label: string; value: string };
  matchesPlayed: number;
  winRate: number;
}

export const PLAYERS: readonly Player[] = [
  { gamertag: "Cypher", realName: "Alex Rivera",      team: "APX", game: "Crosshair Protocol", role: "Entry",    rank: 1, delta:  3, score: 2847, tier: "Diamond",  primaryStat: { label: "K/D",   value: "1.42" }, matchesPlayed: 312, winRate: 0.71 },
  { gamertag: "Volta",  realName: "Jamie Chen",       team: "APX", game: "Crosshair Protocol", role: "Support", rank: 2, delta:  0, score: 2791, tier: "Diamond",  primaryStat: { label: "K/D",   value: "1.18" }, matchesPlayed: 304, winRate: 0.69 },
  { gamertag: "Hex",    realName: "Marcus Ohene",     team: "LNX", game: "Crosshair Protocol", role: "Sniper",   rank: 3, delta: -1, score: 2755, tier: "Platinum", primaryStat: { label: "HS%",   value: "62" },   matchesPlayed: 287, winRate: 0.66 },
  { gamertag: "Vapor",  realName: "Sasha Lindberg",   team: "LNX", game: "Crosshair Protocol", role: "Captain",  rank: 4, delta:  2, score: 2712, tier: "Platinum", primaryStat: { label: "K/D",   value: "1.31" }, matchesPlayed: 281, winRate: 0.65 },
  { gamertag: "Quark",  realName: "Priya Sharma",     team: "ZNL", game: "Aether Ascendant",   role: "Mid",     rank: 5, delta:  0, score: 2690, tier: "Gold",     primaryStat: { label: "KDA",   value: "5.4" },  matchesPlayed: 256, winRate: 0.62 },
  { gamertag: "Atlas",  realName: "Kenji Tanaka",     team: "ZNL", game: "Aether Ascendant",   role: "Top",     rank: 6, delta:  4, score: 2641, tier: "Gold",     primaryStat: { label: "CS/min",value: "8.4" },  matchesPlayed: 234, winRate: 0.60 },
  { gamertag: "Halo",   realName: "Emma Whitehall",   team: "ARC", game: "Aether Ascendant",   role: "Support", rank: 7, delta: -2, score: 2598, tier: "Gold",     primaryStat: { label: "Vision",value: "94" },   matchesPlayed: 218, winRate: 0.58 },
  { gamertag: "Jinx",   realName: "Riley Park",       team: "ARC", game: "Aether Ascendant",   role: "ADC",     rank: 8, delta:  1, score: 2547, tier: "Silver",   primaryStat: { label: "DPM",   value: "742" },  matchesPlayed: 201, winRate: 0.56 },
  { gamertag: "Rune",   realName: "David Park",       team: "PHX", game: "Vector Arena",       role: "Tank",    rank: 9, delta: -3, score: 2502, tier: "Silver",   primaryStat: { label: "Mit",   value: "8.2K" }, matchesPlayed: 192, winRate: 0.54 },
  { gamertag: "Echo",   realName: "Yuki Suzuki",      team: "PHX", game: "Vector Arena",       role: "DPS",     rank: 10, delta:  0, score: 2478, tier: "Silver",   primaryStat: { label: "Elims", value: "21.5" }, matchesPlayed: 184, winRate: 0.52 },
];

export type TournamentStatus = "live" | "upcoming" | "completed";

export interface Tournament {
  id: string;
  name: string;
  game: string;
  format: "Single Elim" | "Double Elim" | "Round Robin" | "Swiss";
  teamCount: number;
  prizePool: string;
  status: TournamentStatus;
  /** For live: round in progress. For upcoming: starts in. For completed: champion */
  detail: string;
}

export const TOURNAMENTS: readonly Tournament[] = [
  { id: "spring-cup-open",    name: "Spring Cup Open",        game: "Crosshair Protocol", format: "Single Elim", teamCount: 4,  prizePool: "$48,000", status: "live",      detail: "Quarter Finals · 2/4 matches in progress" },
  { id: "aether-major",       name: "Aether Major",           game: "Aether Ascendant",   format: "Double Elim", teamCount: 8,  prizePool: "$120,000",status: "live",      detail: "Upper Bracket · Round 2" },
  { id: "vector-clash",       name: "Vector Clash",           game: "Vector Arena",       format: "Round Robin", teamCount: 12, prizePool: "$25,000", status: "live",      detail: "Group Stage · Day 3 of 5" },
  { id: "fracture-circuit-q2",name: "Fracture Circuit Q2",    game: "Fracture Royale",    format: "Swiss",       teamCount: 32, prizePool: "$80,000", status: "live",      detail: "Round 4 of 7 · 18 teams remaining" },
  { id: "winter-finals",      name: "Winter Finals 2026",     game: "Crosshair Protocol", format: "Single Elim", teamCount: 16, prizePool: "$200,000",status: "upcoming",  detail: "Starts in 12 days" },
  { id: "spring-qualifier",   name: "Spring Qualifier",       game: "Aether Ascendant",   format: "Swiss",       teamCount: 64, prizePool: "$15,000", status: "upcoming",  detail: "Registration closes in 4 days" },
  { id: "rookie-cup-mar",     name: "Rookie Cup · March",     game: "Vector Arena",       format: "Single Elim", teamCount: 16, prizePool: "$5,000",  status: "completed", detail: "Champion: Phoenix Strike (3-1 vs Mythos)" },
  { id: "open-invitational",  name: "Open Invitational",      game: "Aether Ascendant",   format: "Double Elim", teamCount: 8,  prizePool: "$50,000", status: "completed", detail: "Champion: Zenith League (3-2 vs Arcane)" },
];

export type MatchStatus = "live" | "upcoming" | "completed";

export interface Match {
  id: string;
  teamA: { tag: string; name: string; score: number };
  teamB: { tag: string; name: string; score: number };
  game: string;
  tournament: string;
  /** "47:23" for live (elapsed), "in 2h" for upcoming, ISO date for completed */
  time: string;
  status: MatchStatus;
  hasReplay?: boolean;
}

export const MATCHES: readonly Match[] = [
  // Live
  { id: "m1", teamA: { tag: "APX", name: "Apex Riders",   score: 3 }, teamB: { tag: "NVA", name: "Nova Esports",   score: 2 }, game: "Crosshair Protocol", tournament: "Spring Cup Open · QF",   time: "47:23", status: "live" },
  { id: "m2", teamA: { tag: "LNX", name: "Lynx Squadron", score: 1 }, teamB: { tag: "VTX", name: "Vortex Gaming",  score: 1 }, game: "Crosshair Protocol", tournament: "Spring Cup Open · QF",   time: "12:08", status: "live" },
  { id: "m3", teamA: { tag: "ZNL", name: "Zenith League", score: 0 }, teamB: { tag: "ARC", name: "Arcane Circuit", score: 0 }, game: "Aether Ascendant",   tournament: "Aether Major · UB R2",   time: "00:54", status: "live" },
  { id: "m4", teamA: { tag: "PHX", name: "Phoenix Strike",score: 2 }, teamB: { tag: "MTH", name: "Mythos Crew",    score: 1 }, game: "Vector Arena",       tournament: "Vector Clash · Group A", time: "23:11", status: "live" },
  // Upcoming
  { id: "m5", teamA: { tag: "APX", name: "Apex Riders",   score: 0 }, teamB: { tag: "LNX", name: "Lynx Squadron",  score: 0 }, game: "Crosshair Protocol", tournament: "Spring Cup Open · SF",   time: "in 4h",  status: "upcoming" },
  { id: "m6", teamA: { tag: "ZNL", name: "Zenith League", score: 0 }, teamB: { tag: "PHX", name: "Phoenix Strike", score: 0 }, game: "Aether Ascendant",   tournament: "Aether Major · UB R3",   time: "in 6h",  status: "upcoming" },
  { id: "m7", teamA: { tag: "ARC", name: "Arcane Circuit",score: 0 }, teamB: { tag: "MTH", name: "Mythos Crew",    score: 0 }, game: "Vector Arena",       tournament: "Vector Clash · Group B", time: "in 1d",  status: "upcoming" },
  // Completed
  { id: "m8", teamA: { tag: "APX", name: "Apex Riders",   score: 3 }, teamB: { tag: "ZNL", name: "Zenith League",  score: 2 }, game: "Crosshair Protocol", tournament: "Spring Cup Open · R1",   time: "yesterday", status: "completed", hasReplay: true },
  { id: "m9", teamA: { tag: "LNX", name: "Lynx Squadron", score: 3 }, teamB: { tag: "MTH", name: "Mythos Crew",    score: 0 }, game: "Crosshair Protocol", tournament: "Spring Cup Open · R1",   time: "yesterday", status: "completed", hasReplay: true },
  { id: "m10", teamA: { tag: "PHX", name: "Phoenix Strike",score: 1 }, teamB: { tag: "VTX", name: "Vortex Gaming", score: 3 }, game: "Vector Arena",       tournament: "Vector Clash · Group A", time: "2 days ago", status: "completed", hasReplay: true },
];

/** Top-level KPIs shown on the dashboard overview. */
export const DASHBOARD_KPIS = [
  { label: "Active tournaments", value: "16",     delta: "+3 this week" },
  { label: "Live matches now",   value: "4",      delta: "2 going to finals" },
  { label: "Prize pool managed", value: "$2.4M",  delta: "+$320K this month" },
  { label: "Registered players", value: "542,189",delta: "+8,412 this week" },
] as const;

/** 30-day activity series for the area chart. Synthetic but with a
 *  realistic shape: midweek scrim peaks + weekend tournament spikes. */
export const ACTIVITY_30D = [
  120, 145, 168, 152, 184, 312, 289,
  142, 165, 188, 178, 210, 348, 322,
  155, 178, 201, 195, 232, 376, 354,
  168, 192, 218, 211, 248, 412, 388,
  182, 208,
] as const;
