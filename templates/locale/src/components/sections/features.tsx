/* DEMO_CONTENT
 * Locale feature highlights — postcard editorial grid.
 *
 * Six features rendered as travel-magazine "destination cards": each gets a
 * warm gradient photo-frame area with an overlaid icon stamp and a
 * destination-tag eyebrow, then a caption strip below with the feature
 * name in Bricolage display and a short editorial paragraph. Replaces the
 * SaaS-flavoured bento grid the kit's earlier draft inherited.
 *
 * Server Component — renders static markup only; the scroll-triggered
 * entrance animation is isolated inside <RevealOnScroll> (the only client
 * boundary in this subtree), so this file does NOT need `"use client"`.
 */
import {
  Home,
  Repeat2,
  CalendarRange,
  Sparkles,
  MessageSquare,
  BarChart3,
} from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Postcard } from "@/components/ui/postcard";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { Stamp } from "@/components/ui/stamp";
import { SITE_CONFIG } from "@/lib/site-config";
import { FeaturePreview, type PreviewKind } from "@/components/sections/feature-preview";
import type { CSSProperties } from "react";

type Gradient = "sunset" | "dawn" | "dusk" | "tropics" | "midnight";

interface FeatureBlock {
  icon: typeof Home;
  destination: string; // eyebrow tag — reads like a postcard stamp
  title: string;
  description: string;
  gradient: Gradient;
  stampLabel: string;
  stampSub?: string;
  stampTone: "accent" | "success" | "info";
  rotation: number; // ± degrees, gives the grid a hand-pinned feel
  preview: PreviewKind; // mini surface illustration inside the photo frame
}

const FEATURES: FeatureBlock[] = [
  {
    icon: Home,
    destination: "Portfolio",
    title: "Multi-property portfolio",
    description:
      "Photo-rich cards with occupancy ring, current rate, and status flags. Sort by occupancy, rate, or name, the entire portfolio at a glance.",
    gradient: "sunset",
    stampLabel: "12 active",
    stampSub: "Portfolio",
    stampTone: "accent",
    rotation: -1.5,
    preview: "portfolio",
  },
  {
    icon: Repeat2,
    destination: "Channels",
    title: "Channel sync",
    description:
      "Two-way calendar and rate sync with Airbnb, Booking.com, VRBO, Expedia, and your direct site. Rate parity warnings within five minutes of drift.",
    gradient: "dawn",
    stampLabel: "5 channels",
    stampSub: "Live",
    stampTone: "success",
    rotation: 1.5,
    preview: "channels",
  },
  {
    icon: CalendarRange,
    destination: "Reservations",
    title: "Gantt timeline",
    description:
      "Channel-coloured bars across a property-row timeline. Hover for guest, dates, channel, total. Keyboard-extend stays with arrow keys.",
    gradient: "dusk",
    stampLabel: "Keyboard",
    stampSub: "WCAG 2.5.7",
    stampTone: "info",
    rotation: -1,
    preview: "gantt",
  },
  {
    icon: Sparkles,
    destination: "Housekeeping",
    title: "Status tile board",
    description:
      "Clean / Dirty / In Progress / Do Not Disturb tiles with assignee chips and last-updated stamps. Bulk reassign across units in 30 seconds.",
    gradient: "tropics",
    stampLabel: "Bulk",
    stampSub: "Reassign",
    stampTone: "accent",
    rotation: 1,
    preview: "status-tiles",
  },
  {
    icon: MessageSquare,
    destination: "Inbox",
    title: "Unified guest inbox",
    description:
      "Every channel, one thread per guest. Channel-source badges plus variable-driven templates that read like a concierge, not a script.",
    gradient: "midnight",
    stampLabel: "+8 to +12",
    stampSub: "Review pts",
    stampTone: "success",
    rotation: -1.5,
    preview: "inbox",
  },
  {
    icon: BarChart3,
    destination: "Analytics",
    title: "RevPAR · ADR · Occupancy",
    description:
      "Booking-source donut, lead-time curves, top-property ranking. The lens that turns 'how busy are we?' into 'where are we leaving money?'",
    gradient: "sunset",
    stampLabel: "+22%",
    stampSub: "Avg uplift",
    stampTone: "accent",
    rotation: 2,
    preview: "revpar",
  },
];

export function Features() {
  return (
    <section
      id="features"
      className="section-offscreen relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
      aria-labelledby="features-heading"
    >
      {/* Ambient glow */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.5]} radius={[0.8, 0.6]} intensity={0.1} />
        </div>
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Section header */}
        <RevealOnScroll variant="fade-up" className="mx-auto mb-16 max-w-2xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--brand-accent-text)]">
            The collection
          </p>
          <h2
            id="features-heading"
            className="mb-4 font-display font-normal tracking-tight text-[var(--text-primary)]"
            style={{
              fontSize: "clamp(1.8rem, 3vw + 0.5rem, 3rem)",
              fontFeatureSettings: "'liga' 1, 'dlig' 1",
            }}
          >
            Built for hosts who run{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              more than one place
            </span>
          </h2>
          <p
            className="text-[var(--text-secondary)] leading-relaxed"
            style={{ fontSize: "clamp(0.95rem, 1vw + 0.5rem, 1.125rem)" }}
          >
            Six destinations on the {SITE_CONFIG.name} map: each a fully wired surface, not a
            roadmap promise.
          </p>
        </RevealOnScroll>

        {/* Postcard grid — 3 cols on lg, 2 on md, 1 on sm.
            Each card lands at a non-zero per-card rotation supplied via
            `--card-rotation`. The CSS hover state overrides this to
            `rotate(0deg) translateY(-4px)`. We can't use plain
            `animate-fade-up` (lands at `transform: none`) because it
            would clobber the resting rotation — so the entry is
            opacity-only via `animate-fade-in`, and the rotation is
            applied via the existing `[transform:...]` arbitrary class
            (unaffected by the fade keyframe). */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {FEATURES.map((feat, i) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                style={{
                  "--card-rotation": `${feat.rotation}deg`,
                  animationDelay: `${(i % 3) * 80}ms`,
                } as CSSProperties}
                className="animate-fade-in group hover:[transform:rotate(0deg)_translateY(-4px)] [transform:rotate(var(--card-rotation))] transition-transform duration-500"
              >
                <Postcard variant="polaroid" gradient={feat.gradient} aspect="4 / 5" flat>
                  <div className="relative flex h-full flex-col">
                    {/* Photo-frame area */}
                    <div className="relative flex-1 overflow-hidden rounded-md">
                      {/* Mini surface preview — sits centred above the gradient,
                          below the tag + stamp overlays. Pure SVG/CSS, no
                          assets, no client boundary. */}
                      <FeaturePreview kind={feat.preview} />
                      {/* Soft inner gradient mask for legibility */}
                      <div
                        className="absolute inset-0"
                        style={{
                          backgroundImage:
                            "linear-gradient(to top, var(--scrim-overlay-mid) 0%, transparent 55%)",
                        }}
                        aria-hidden="true"
                      />
                      {/* Destination tag — top-left */}
                      <div className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-sm bg-white/90 px-2 py-0.5 text-[10px] font-bold uppercase tracking-[0.2em] text-brand-accent-foreground backdrop-blur-sm">
                        <Icon className="h-2.5 w-2.5" aria-hidden="true" />
                        {feat.destination}
                      </div>
                      {/* Stamp — top-right overlap */}
                      <div className="absolute -top-1 -right-1">
                        <Stamp
                          label={feat.stampLabel}
                          sub={feat.stampSub}
                          variant="rect"
                          tone={feat.stampTone}
                          rotation={feat.rotation > 0 ? -6 : 6}
                        />
                      </div>
                    </div>

                    {/* Caption strip (polaroid bottom band) */}
                    <div className="absolute -bottom-[34px] left-0 right-0 px-1">
                      <h3
                        className="font-display text-base font-normal leading-tight text-[var(--text-primary)]"
                        style={{ fontFeatureSettings: "'liga' 1, 'dlig' 1" }}
                      >
                        {feat.title}
                      </h3>
                    </div>
                  </div>
                </Postcard>

                {/* Description sits below the postcard so the polaroid frame
                    keeps its physical-object proportions while the editorial
                    body copy wraps cleanly underneath. */}
                <p className="mt-12 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
