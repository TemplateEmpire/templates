/* DEMO_CONTENT
 * Features section for Rift Gaming/Esports kit. Five core platform
 * pillars — bracket management, team management, live
 * match tracking, player stats, and stream integration.
 *
 * Layout: asymmetric bento grid (3 cols on lg) so the marquee feature
 * (bracket management) gets a tall left column and the rest tile in
 * 2×2 on the right. Reads as a broadcast scoreboard rather than a
 * generic SaaS feature grid.
 *
 * Animation: <RevealOnScroll> adaptive entry. Canary experiment Phase 2:
 * desktop gets MotionDiv whileInView, mobile keeps CSS `animate-*`
 * utilities to preserve Lighthouse mobile Perf ≥ 90.
 */
import {
  Trophy,
  Users,
  Swords,
  Gamepad2,
  Radio,
} from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

type Feature = {
  icon: typeof Trophy;
  eyebrow: string;
  title: string;
  body: string;
  /** Tailwind grid-area classes for bento layout */
  cls: string;
};

const FEATURES: Feature[] = [
  {
    icon: Trophy,
    eyebrow: "Tournament Engine",
    title: "Bracket trees, built for the broadcast",
    body: "Single and double elimination, round-robin, and Swiss formats. Drag-and-drop seed editor, live score input per match, and a one-click share link that organisers send to teams and fans alike.",
    cls: "lg:row-span-2",
  },
  {
    icon: Users,
    eyebrow: "Roster Management",
    title: "Teams, players, and substitutes: handled",
    body: "Track active rosters, ELO ratings, and head-to-head records. Manage substitutes, role assignments, and per-game line-ups. Players join teams via Discord-linked profiles.",
    cls: "",
  },
  {
    icon: Swords,
    eyebrow: "Live Match Tracking",
    title: "Live, upcoming, completed: one queue",
    body: "Tabbed match feed with pulsing live indicators, score-input forms, and replay links on completed matches. Map and game-mode metadata feed straight into the analytics view.",
    cls: "",
  },
  {
    icon: Gamepad2,
    eyebrow: "Player Stats",
    title: "K/D, win-rate, and tier badges",
    body: "Per-player profile cards with game-specific stat schemas (K/D/A, headshot %, healing done; pick the metrics that matter). Bronze through Pro tier badges with rank-delta indicators.",
    cls: "",
  },
  {
    icon: Radio,
    eyebrow: "Stream Hub",
    title: "Twitch, YouTube, Kick: embedded",
    body: "Pull live streams onto the platform with viewer-count badges and pulsing live indicators. Schedule upcoming streams and archive VODs to a searchable grid keyed by tournament and team.",
    cls: "",
  },
];

export function Features() {
  return (
    <section
      id="features"
      className="page-section relative px-6 scroll-mt-20"
      style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
    >
      <div className="mx-auto max-w-7xl">
        {/* Section header */}
        <RevealOnScroll variant="fade-up" as="div" className="mb-14 max-w-3xl">
          <p
            className="animate-fade-up mb-4 font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)"
          >
            What {SITE_CONFIG.name} runs
          </p>
          <h2
            className="animate-fade-up mb-4 font-display font-semibold tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(2rem, 3vw + 0.75rem, 3.25rem)", lineHeight: "1.05", animationDelay: "50ms" }}
          >
            Every layer of competitive gaming, in one platform.
          </h2>
          <p
            className="animate-fade-up text-(--text-secondary) leading-relaxed"
            style={{ fontSize: "clamp(1rem, 1vw + 0.5rem, 1.15rem)", animationDelay: "120ms" }}
          >
            Run brackets, manage teams, track matches, surface stats, and integrate streams, without
            the spreadsheet sprawl. Built for organisers who run repeat events and leagues that need
            to scale from local LAN to global championship.
          </p>
        </RevealOnScroll>

        {/* Bento grid — left column tall, right column 2×2 */}
        <div className="grid gap-4 md:gap-5 lg:grid-cols-3 lg:grid-rows-2">
          {FEATURES.map(({ icon: Icon, eyebrow, title, body, cls }, i) => (
            <RevealOnScroll
              key={title}
              variant="fade-up"
              delayMs={180 + i * 70}
              className={cls}
            >
              <article
                className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-7 transition-colors hover:border-(--brand-accent)/35"
              >
                {/* Corner glow — strengthens on hover */}
                <div
                  className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full bg-(--brand-accent) opacity-[0.06] blur-3xl transition-opacity duration-500 group-hover:opacity-[0.14]"
                  aria-hidden="true"
                />

                <div className="relative z-10 flex h-full flex-col">
                  <div className="mb-5 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-(--brand-accent)/25 bg-(--brand-accent)/10">
                    <Icon className="h-5 w-5 text-(--brand-accent)" aria-hidden="true" />
                  </div>

                  <p className="mb-2 font-display text-[10px] font-semibold uppercase tracking-[0.2em] text-(--brand-accent-text)">
                    {eyebrow}
                  </p>
                  <h3 className="mb-3 font-display text-xl font-semibold leading-snug text-(--text-primary)">
                    {title}
                  </h3>
                  <p className="text-sm leading-relaxed text-(--text-secondary)">{body}</p>
                </div>
              </article>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
