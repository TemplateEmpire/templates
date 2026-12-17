/* DEMO_CONTENT
 * How it works — travel-magazine journey strip.
 *
 * Four steps rendered as horizontal itinerary on desktop / vertical
 * sequence on mobile. Each step is a Postcard-framed card with a
 * passport-stamp number, a Bricolage display title, an editorial
 * paragraph, and a small inline visual that previews the workflow at
 * that step. Itinerary lines connect the cards on desktop. The kit's
 * earlier draft used a GSAP scroll-pin with browser-chrome mockups
 * — replaced wholesale here for the
 * editorial posture the kit spec calls for.
 *
 * Server Component — renders static markup only; the scroll-triggered
 * entrance animation is isolated inside <RevealOnScroll> (the only client
 * boundary in this subtree), so this file does NOT need `"use client"`.
 */
import {
  Building2,
  Link2,
  CalendarRange,
  MessageCircle,
  Star,
  CheckCircle2,
} from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Postcard } from "@/components/ui/postcard";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { Stamp } from "@/components/ui/stamp";
import { ItineraryLine } from "@/components/ui/itinerary-line";

type Gradient = "sunset" | "dawn" | "dusk" | "tropics" | "midnight";

interface Step {
  number: string;
  icon: typeof Building2;
  title: string;
  description: string;
  gradient: Gradient;
  Visual: React.ComponentType;
}

/* ── Inline step visuals — small enough to live next to the journey card */

function ListVisual() {
  return (
    <div className="flex flex-col gap-2 rounded-md border border-white/10 bg-[var(--bg-deep)]/60 p-3 backdrop-blur-sm">
      <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-wider text-white/85">
        <Building2 className="h-3 w-3" aria-hidden="true" />
        Apartment · 1 BR · 2 guests
      </div>
      {[
        { label: "Property", value: "The Tangerine Loft" },
        { label: "City", value: "Lisbon, Portugal" },
        { label: "Rate", value: "€145" },
      ].map((row) => (
        <div key={row.label} className="flex items-baseline justify-between text-[11px]">
          <span className="text-white/55">{row.label}</span>
          <span className="font-medium text-white">{row.value}</span>
        </div>
      ))}
      <div
        className="mt-1 inline-flex items-center gap-1 self-start rounded-sm border border-[color:var(--severity-success)]/40 bg-[color:var(--severity-success)]/10 px-1.5 py-0.5 text-[9px] font-semibold"
        style={{ color: "var(--severity-success)" }}
      >
        <CheckCircle2 className="h-2.5 w-2.5" aria-hidden="true" />
        Listing ready
      </div>
    </div>
  );
}

function SyncVisual() {
  const channels = [
    { name: "Airbnb", state: "Synced" },
    { name: "Booking.com", state: "Synced" },
    { name: "VRBO", state: "Synced" },
    { name: "Expedia", state: "Connecting" },
    { name: "Direct", state: "Live" },
  ];
  return (
    <div className="flex flex-col gap-1.5 rounded-md border border-white/10 bg-[var(--bg-deep)]/60 p-3 backdrop-blur-sm">
      {channels.map((c) => (
        <div
          key={c.name}
          className="flex items-center justify-between rounded border border-white/8 bg-white/5 px-2 py-1.5"
        >
          <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white">
            <Link2 className="h-2.5 w-2.5" aria-hidden="true" />
            {c.name}
          </span>
          <span
            className="rounded-sm px-1.5 py-0.5 text-[9px] font-semibold"
            style={{
              color:
                c.state === "Connecting"
                  ? "var(--severity-info)"
                  : "var(--severity-success)",
              background:
                c.state === "Connecting"
                  ? "color-mix(in srgb, var(--severity-info) 18%, transparent)"
                  : "color-mix(in srgb, var(--severity-success) 18%, transparent)",
            }}
          >
            {c.state}
          </span>
        </div>
      ))}
    </div>
  );
}

function CalendarVisual() {
  const days = Array.from({ length: 14 }, (_, i) => i);
  const bookings = [
    { start: 2, span: 3, channel: "success" as const },
    { start: 6, span: 4, channel: "info" as const },
    { start: 11, span: 3, channel: "warning" as const },
  ];
  return (
    <div className="rounded-md border border-white/10 bg-[var(--bg-deep)]/60 p-3 backdrop-blur-sm">
      <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-wider text-white/85">
        <span>14 days</span>
        <span>3 bookings</span>
      </div>
      <div className="relative grid grid-cols-14 gap-px" style={{ gridTemplateColumns: "repeat(14, minmax(0, 1fr))" }}>
        {days.map((d) => (
          <div key={d} className="h-6 rounded-sm bg-white/5" aria-hidden="true" />
        ))}
        {bookings.map((b, i) => (
          <div
            key={i}
            className="absolute h-6 rounded-sm"
            style={{
              left: `calc(${(b.start / 14) * 100}% + 1px)`,
              width: `calc(${(b.span / 14) * 100}% - 2px)`,
              top: 0,
              background: `color-mix(in srgb, var(--severity-${b.channel}) 75%, transparent)`,
            }}
            aria-hidden="true"
          />
        ))}
      </div>
    </div>
  );
}

function ReviewVisual() {
  return (
    <div className="flex flex-col gap-2 rounded-md border border-white/10 bg-[var(--bg-deep)]/60 p-3 backdrop-blur-sm">
      <div className="rounded bg-white/5 px-2.5 py-1.5">
        <p className="text-[11px] leading-snug text-white/90">
          &ldquo;The door code worked perfectly and the bakery on Rua das Flores was the
          highlight you mentioned.&rdquo;
        </p>
      </div>
      <div className="flex items-center justify-between">
        <span className="text-[10px] font-medium text-white/70">Anna L. · Sweden</span>
        <span className="inline-flex items-center gap-0.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star
              key={i}
              className="h-2.5 w-2.5 fill-current"
              style={{ color: "var(--brand-accent-text)" }}
              aria-hidden="true"
            />
          ))}
        </span>
      </div>
    </div>
  );
}

const STEPS: Step[] = [
  {
    number: "01",
    icon: Building2,
    title: "List your property",
    description:
      "Photo, address, type, and rate, done in under two minutes. Auto-generates the listing skeleton; ready to publish to channels on the next step.",
    gradient: "sunset",
    Visual: ListVisual,
  },
  {
    number: "02",
    icon: Link2,
    title: "Sync your channels",
    description:
      "Airbnb, Booking.com, VRBO, Expedia, and your direct site, in step every minute. Rate parity warnings within five.",
    gradient: "dawn",
    Visual: SyncVisual,
  },
  {
    number: "03",
    icon: CalendarRange,
    title: "Receive bookings",
    description:
      "Bookings flow into the unified reservation timeline. Channel-coloured bars, keyboard-nudge to extend stays, hover popovers with guest details.",
    gradient: "tropics",
    Visual: CalendarVisual,
  },
  {
    number: "04",
    icon: MessageCircle,
    title: "Welcome and review",
    description:
      "Templated messages send at booking, T-3 pre-arrival, in-stay, and post-checkout. Review-rate lift averages 8–12 percentage points.",
    gradient: "dusk",
    Visual: ReviewVisual,
  },
];

export function HowItWorks() {
  return (
    <section
      className="section-offscreen relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
      aria-labelledby="how-it-works-heading"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.45]} radius={[0.85, 0.55]} intensity={0.09} />
        </div>
      </div>

      <div className="mx-auto max-w-7xl">
        {/* Header */}
        <RevealOnScroll variant="fade-up" className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--brand-accent-text)]">
            The itinerary
          </p>
          <h2
            id="how-it-works-heading"
            className="font-display font-normal tracking-tight text-[var(--text-primary)]"
            style={{
              fontSize: "clamp(1.8rem, 3vw + 0.5rem, 3rem)",
              fontFeatureSettings: "'liga' 1, 'dlig' 1",
            }}
          >
            From listing to{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              five-star review
            </span>
          </h2>
        </RevealOnScroll>

        {/* Journey strip — 4 columns on lg, 2 on md, 1 on sm */}
        <div className="grid gap-x-6 gap-y-12 md:grid-cols-2 lg:grid-cols-4 lg:gap-x-4">
          {STEPS.map((step, i) => {
            const Visual = step.Visual;
            const isLast = i === STEPS.length - 1;
            return (
              <div key={step.number} className="relative flex flex-col">
                <RevealOnScroll variant="fade-up" delayMs={i * 80}>
                  <Postcard variant="landscape" gradient={step.gradient} flat aspect="4 / 5">
                    <div className="relative flex h-full flex-col gap-3">
                      {/* Stamp number — passport circle */}
                      <div className="self-start">
                        <Stamp
                          label={step.number}
                          sub="STEP"
                          variant="circle"
                          tone="accent"
                          rotation={i % 2 === 0 ? -6 : 6}
                          className="!h-12 !w-12"
                        />
                      </div>
                      {/* Inline visual */}
                      <div className="flex-1">
                        <Visual />
                      </div>
                    </div>
                  </Postcard>
                </RevealOnScroll>

                {/* Caption below postcard */}
                <div className="mt-5 px-1">
                  <h3
                    className="mb-2 font-display text-lg font-normal leading-tight text-[var(--text-primary)]"
                    style={{ fontFeatureSettings: "'liga' 1, 'dlig' 1" }}
                  >
                    {step.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                    {step.description}
                  </p>
                </div>

                {/* Itinerary line — desktop only, between cards */}
                {!isLast && (
                  <div
                    className="pointer-events-none absolute -right-2 top-[42%] hidden w-4 lg:block"
                    aria-hidden="true"
                  >
                    <ItineraryLine orientation="horizontal" length="100%" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
