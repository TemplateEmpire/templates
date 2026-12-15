/* DEMO_CONTENT
 * Locale features deep-dive page. Each section expands one of the bento
 * cards from the home page into a full feature breakdown with bullets and
 * a visual callout. Replace copy and metrics before publishing.
 */
import Link from "next/link";
import {
  Home,
  Repeat2,
  CalendarRange,
  Sparkles,
  MessageSquare,
  BarChart3,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Cta } from "@/components/sections/cta";
import { SITE_CONFIG } from "@/lib/site-config";

interface FeatureBlock {
  icon: typeof Home;
  eyebrow: string;
  title: string;
  description: string;
  bullets: string[];
  callout: { label: string; value: string; sub: string };
  reverse?: boolean;
}

const FEATURES: FeatureBlock[] = [
  {
    icon: Home,
    eyebrow: "Properties",
    title: "Multi-property management without the spreadsheet",
    description:
      "Photo-rich property cards with occupancy ring, current rate, status flags, and amenity tags. Sort by occupancy, rate, or name, the entire portfolio at a glance, never a tab away.",
    bullets: [
      "Up to 25 properties on Manager, unlimited on Enterprise",
      "Custom property fields (license number, owner, region, anything)",
      "Bulk edit across multiple properties in one action",
      "30-day status archive with audit trail per property",
    ],
    callout: { label: "Switch time", value: "<2 min", sub: "to add a new property end-to-end" },
  },
  {
    icon: Repeat2,
    eyebrow: "Channel sync",
    title: "Two-way calendar + rate sync, every minute",
    description:
      "Airbnb, Booking.com, VRBO, Expedia, and your direct site stay in step automatically. Three-direction reconciliation handles the edge cases other tools skip, outbound, inbound, and conflict resolution when two channels write at once.",
    bullets: [
      "Sync runs every 1 minute on Manager, real-time on Enterprise",
      "Rate parity warnings within 5 minutes of divergence",
      "Channel commission tracking baked into revenue reports",
      "Direct booking widget included: no extra integration",
    ],
    callout: { label: "Sync uptime", value: "99.4%", sub: "across the last 90 days" },
    reverse: true,
  },
  {
    icon: CalendarRange,
    eyebrow: "Reservations",
    title: "Gantt timeline you can scrub, scan, and re-plan",
    description:
      "Properties as rows, bookings as channel-coloured bars. Tab through reservations for guest, dates, channel, and total. Use the keyboard to extend a stay, scrub the timeline to any window, past, present, or future.",
    bullets: [
      "Channel-coloured bars (Airbnb / Booking.com / VRBO / Direct)",
      "Keyboard-nudge to extend stays (WCAG 2.2 SC 2.5.7 alternative)",
      "Configurable 7 / 14 / 30-day window picker",
      "Developer wires drag-to-extend once a real reservation API is connected",
    ],
    callout: { label: "Avg. ops time", value: "−3 hrs", sub: "saved per host per day" },
  },
  {
    icon: Sparkles,
    eyebrow: "Housekeeping",
    title: "Tile board that turns chaos into choreography",
    description:
      "Every unit's status (Clean, Dirty, In Progress, Do Not Disturb) colour-coded and updated by the cleaner on their phone. Bulk reassign in 30 seconds when someone calls out. Last-updated timestamp on every tile.",
    bullets: [
      "Per-unit status with assignee chip and last-updated timestamp",
      "Bulk reassign across multiple units in one action",
      "Auto-flag when a clean blocks the next check-in",
      "Mobile-responsive interface: full housekeeper board on any phone browser",
    ],
    callout: { label: "Recovery time", value: "30 sec", sub: "to reassign three turnovers" },
    reverse: true,
  },
  {
    icon: MessageSquare,
    eyebrow: "Guest messaging",
    title: "One thread per guest. Every channel. One inbox.",
    description:
      "Airbnb, Booking.com, your direct guests, same thread, same templates, same history. Channel-source badges so you always know where a message came from. Variable-driven templates that read like a concierge, not a script.",
    bullets: [
      "Templated messages at booking, T-3 pre-arrival, in-stay, post-checkout",
      "Variable-driven personalisation (guest name, property, wifi, parking)",
      "Translate template to guest's language before sending (developer wires translation API)",
      "Channel-aware tone: same message, channel-tuned voice",
    ],
    callout: { label: "Review-rate lift", value: "+8 to +12 pts", sub: "in the first quarter" },
  },
  {
    icon: BarChart3,
    eyebrow: "Analytics",
    title: "RevPAR, ADR, and the lens that turns it into a P&L",
    description:
      "RevPAR, ADR, and occupancy by period with prior-period comparison. Booking-source donut. Top-property ranking. Lead-time curves. The numbers that move the conversation from 'how busy are we?' to 'where are we leaving money?'",
    bullets: [
      "RevPAR / ADR / occupancy with prior-period comparison",
      "Booking source breakdown (channel mix + revenue attribution)",
      "Top-property ranking with revenue and occupancy columns",
      "Lead-time bucket distribution to inform pricing curves",
    ],
    callout: { label: "Avg. revenue uplift", value: "+22%", sub: "across portfolios on Manager+" },
    reverse: true,
  },
];

export default function FeaturesPage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-[var(--bg-deep)]">
      <Navbar />

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.7, 0.5]} intensity={0.12} />
          </div>
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">
            Features
          </p>
          <h1 className="mb-6 font-display text-4xl font-normal tracking-tight md:text-6xl">
            Everything you need to run{" "}
            <span className="italic text-[var(--brand-accent)]">a portfolio</span>
          </h1>
          <p className="text-lg text-[var(--text-secondary)]">
            Six core surfaces (properties, channels, reservations, housekeeping, messaging,
            analytics) engineered to work together, not bolted alongside each other.
          </p>
        </div>
      </section>

      {/* Feature blocks */}
      <section className="px-6 py-12">
        <div className="mx-auto max-w-6xl space-y-24">
          {FEATURES.map((f, i) => {
            const Icon = f.icon;
            return (
              <article
                key={f.title}
                className={`grid grid-cols-1 gap-12 lg:grid-cols-2 lg:items-center ${
                  f.reverse ? "lg:[&>:first-child]:order-2" : ""
                }`}
                aria-labelledby={`feature-${i}-heading`}
              >
                {/* Text column */}
                <div>
                  <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[var(--brand-accent)]/20 bg-[var(--brand-accent)]/8 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">
                    <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    {f.eyebrow}
                  </div>
                  <h2
                    id={`feature-${i}-heading`}
                    className="mb-5 font-display text-3xl font-normal tracking-tight md:text-4xl"
                  >
                    {f.title}
                  </h2>
                  <p className="mb-6 text-base text-[var(--text-secondary)] leading-relaxed">
                    {f.description}
                  </p>
                  <ul className="mb-8 space-y-3">
                    {f.bullets.map((b) => (
                      <li key={b} className="flex items-start gap-3 text-sm text-[var(--text-secondary)]">
                        <CheckCircle2
                          className="mt-0.5 h-4 w-4 shrink-0 text-[var(--brand-accent)]"
                          aria-hidden="true"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Callout column */}
                <div>
                  <div className="relative aspect-[5/4] overflow-hidden rounded-2xl border border-white/10 bg-[var(--bg-surface)] shadow-2xl">
                    <div className="absolute inset-0 bg-gradient-to-br from-[var(--brand-accent)]/12 via-[var(--bg-surface)] to-[var(--bg-elevated)]" />
                    <div className="relative flex h-full flex-col items-center justify-center px-8 text-center">
                      <div
                        className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl shadow-[0_0_24px_var(--brand-glow)]"
                        style={{ background: "var(--brand-accent)" }}
                        aria-hidden="true"
                      >
                        <Icon className="h-6 w-6 text-[var(--color-primary-foreground)]" />
                      </div>
                      <p className="mb-1 text-xs font-medium uppercase tracking-widest text-[var(--text-tertiary)]">
                        {f.callout.label}
                      </p>
                      <p
                        className="font-display font-normal text-[var(--brand-accent)]"
                        style={{ fontSize: "clamp(2.4rem, 4vw + 1rem, 3.6rem)" }}
                      >
                        {f.callout.value}
                      </p>
                      <p className="mt-2 max-w-[32ch] text-sm text-[var(--text-secondary)]">
                        {f.callout.sub}
                      </p>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* See pricing CTA */}
      <section className="px-6 py-20">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-4 rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-10 text-center">
          <h2 className="font-display text-2xl font-normal tracking-tight md:text-3xl">
            Ready to see the dashboard?
          </h2>
          <p className="max-w-xl text-sm text-[var(--text-secondary)]">
            Compare {SITE_CONFIG.name} plans side-by-side or jump straight into a 14-day trial. No
            credit card required.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <Button asChild>
              <Link href="/pricing/">
                See pricing <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/register/">Start free trial</Link>
            </Button>
          </div>
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      <Cta />
      <Footer />
    </main>
  );
}
