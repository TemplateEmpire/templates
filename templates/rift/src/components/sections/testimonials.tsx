'use client';

/* DEMO_CONTENT
 * Testimonials for Rift Gaming/Esports kit. Speakers are fictional —
 * an org founder, a tournament organiser, a pro player, and a league
 * commissioner — chosen to span the developer personas Rift sells to.
 * Replace quotes, names, and team affiliations with real ones before
 * publishing; never ship real player gamertags or org names without
 * written permission.
 *
 * Animation: <RevealOnScroll> adaptive entry. Canary experiment Phase 2:
 * desktop gets MotionDiv whileInView, mobile keeps CSS `animate-*`
 * utilities to preserve Lighthouse mobile Perf ≥ 90.
 */
import { Quote } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

type Testimonial = {
  quote: string;
  author: string;
  role: string;
  org: string;
  /** Initials shown in the avatar fallback. */
  initials: string;
  /** Tier badge on the avatar — same tier system as the leaderboard. */
  tier?: "Diamond" | "Platinum" | "Gold";
};

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "We ran our entire 32-team Spring Cup off Rift and didn't open a single spreadsheet. The bracket share-link kept teams informed in real time and the stream embeds meant our caster team could pull from one source.",
    author: "Yuki Tanaka",
    role: "Operations Lead",
    org: "Spring Cup Open",
    initials: "YT",
  },
  {
    quote:
      "Rift's roster management is the first one I've used that actually understands substitutes and role-locks per game. Saved us hours every match week.",
    author: "Marcus “Vortex” Reid",
    role: "Owner",
    org: "Apex Riders",
    initials: "MR",
    tier: "Diamond",
  },
  {
    quote:
      "I climbed three tiers in six weeks and the rank-delta visualisation kept me honest about which queues were actually contributing, not the ones I wanted to be.",
    author: "Alex “Cypher” Rivera",
    role: "Pro Player",
    org: "Diamond II",
    initials: "AR",
    tier: "Diamond",
  },
  {
    quote:
      "Running a league means juggling brackets, schedules, and disputes across 16 organisations. Rift gave me one source of truth and our commissioners stopped DMing each other at 2am.",
    author: "Sarah Okafor",
    role: "Commissioner",
    org: "Zenith League",
    initials: "SO",
    tier: "Platinum",
  },
];

const TIER_COLOUR: Record<NonNullable<Testimonial["tier"]>, string> = {
  Diamond:  "var(--chart-2)",
  Platinum: "var(--chart-1)",
  Gold:     "var(--severity-warning)",
};

export function Testimonials() {
  return (
    <section className="page-section relative px-6" style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}>
      <div className="mx-auto max-w-7xl">
        <RevealOnScroll variant="fade-up" as="div" className="mb-12 max-w-2xl">
          <p className="animate-fade-up mb-4 font-display text-[10px] font-semibold uppercase tracking-[0.22em] text-(--brand-accent-text)">
            What organisers say
          </p>
          <h2
            className="animate-fade-up font-display font-semibold tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(2rem, 3vw + 0.75rem, 3.25rem)", lineHeight: "1.05", animationDelay: "50ms" }}
          >
            From local LAN to championship circuit.
          </h2>
          <p className="mt-4 text-sm text-(--text-tertiary)">Sample testimonials. These people and companies are invented.</p>
        </RevealOnScroll>

        <div className="grid gap-5 md:grid-cols-2 lg:gap-6">
          {TESTIMONIALS.map((t, i) => (
            <RevealOnScroll
              key={t.author}
              variant="fade-up"
              delayMs={100 + i * 80}
            >
              <figure className="relative flex h-full flex-col gap-5 rounded-2xl border border-(--brand-accent)/15 bg-gradient-to-br from-(--bg-surface) to-(--bg-deep) p-7">
                <Quote
                  className="h-5 w-5 text-(--brand-accent)/60"
                  aria-hidden="true"
                />

                <blockquote className="font-display text-lg leading-relaxed text-(--text-primary) md:text-xl">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>

                <figcaption className="mt-auto flex items-center gap-3 border-t border-(--brand-accent)/10 pt-4">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full font-display text-xs font-bold uppercase tracking-wider"
                    style={{
                      backgroundColor: "color-mix(in oklch, var(--brand-accent) 18%, transparent)",
                      color: "var(--brand-accent-text)",
                    }}
                    aria-hidden="true"
                  >
                    {t.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold text-(--text-primary)">{t.author}</p>
                    <p className="text-xs text-(--text-tertiary)">
                      {t.role} &middot; {t.org}
                    </p>
                  </div>
                  {t.tier && (
                    <span
                      className="ml-auto shrink-0 rounded-full border px-2 py-0.5 font-display text-[9px] font-semibold uppercase tracking-[0.15em]"
                      style={{
                        color: TIER_COLOUR[t.tier],
                        backgroundColor: `color-mix(in oklch, ${TIER_COLOUR[t.tier]} 10%, transparent)`,
                        borderColor: `color-mix(in oklch, ${TIER_COLOUR[t.tier]} 28%, transparent)`,
                      }}
                    >
                      {t.tier}
                    </span>
                  )}
                </figcaption>
              </figure>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
