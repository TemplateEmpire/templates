/* DEMO_CONTENT
 * Channel integrations page. Each card represents a supported booking
 * platform with sync state, illustration of two-way calendar/rate flow,
 * and a per-channel feature list. Replace partner names, badges, and
 * marketing copy if your channel-mix differs.
 */
import Link from "next/link";
import {
  Repeat2,
  Calendar,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  Globe2,
  Plug,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Cta } from "@/components/sections/cta";
import { SITE_CONFIG } from "@/lib/site-config";

interface ChannelCard {
  id: string;
  name: string;
  category: string;
  description: string;
  bullets: string[];
  syncState: "Live" | "Beta" | "Planned";
  badgeAccent: "success" | "info" | "warning";
  available: boolean;
}

const CHANNELS: ChannelCard[] = [
  {
    id: "airbnb",
    name: "Airbnb",
    category: "Vacation rental marketplace",
    description:
      "Two-way calendar and rate sync, automated message thread merging, and review-rating import. Channel-aware tone preset for the Airbnb guest profile.",
    bullets: [
      "Two-way calendar sync (1-min cadence)",
      "Rate parity warnings against your other channels",
      "Guest message thread merged into the unified inbox",
      "Review pull-through into the Guest directory",
    ],
    syncState: "Live",
    badgeAccent: "success",
    available: true,
  },
  {
    id: "booking",
    name: "Booking.com",
    category: "OTA: global hotel & rental",
    description:
      "Channel-manager-grade integration with rate parity enforcement, length-of-stay rules, and stop-sell management. Operational-tone messaging preset suits the Booking.com guest profile.",
    bullets: [
      "Two-way calendar sync (1-min cadence)",
      "Rate parity enforcement with audit log",
      "Length-of-stay rule sync",
      "Stop-sell from the reservation timeline",
    ],
    syncState: "Live",
    badgeAccent: "success",
    available: true,
  },
  {
    id: "vrbo",
    name: "VRBO",
    category: "Vacation rental marketplace",
    description:
      "Two-way calendar sync with full availability, pricing, and minimum-stay rule propagation. Conflict resolution covers the dual-direction edge cases that cause double bookings.",
    bullets: [
      "Two-way calendar sync (1-min cadence)",
      "Min-stay and gap-day rule sync",
      "Per-property listing health indicators",
      "Conflict resolution with audit log",
    ],
    syncState: "Live",
    badgeAccent: "success",
    available: true,
  },
  {
    id: "expedia",
    name: "Expedia",
    category: "OTA: global hotel & travel",
    description:
      "Calendar, rate, and inventory sync covering Expedia Group's hotel-side properties. Native support for Expedia's UI-driven length-of-stay and rate-plan structures.",
    bullets: [
      "Calendar + rate sync (5-min cadence)",
      "Rate plan and length-of-stay propagation",
      "Inventory sync for room-type properties",
      "Channel commission tracking in revenue reports",
    ],
    syncState: "Live",
    badgeAccent: "success",
    available: true,
  },
  {
    id: "direct",
    name: "Direct booking widget",
    category: "Your own site",
    description:
      "Embeddable booking widget for your direct site, the highest-margin channel because it carries no commission. Drop a single script tag onto any page.",
    bullets: [
      "Single-tag embed (works in any CMS)",
      "Inherits availability and pricing from your portfolio",
      "Stripe / payment-provider hand-off out of the box",
      "Optional 3–5% direct-channel discount within parity terms",
    ],
    syncState: "Live",
    badgeAccent: "success",
    available: true,
  },
  {
    id: "agoda",
    name: "Agoda",
    category: "OTA: Asia-Pacific focus",
    description:
      "Coming soon: beta access available for portfolios with significant APAC inventory. Two-way calendar sync, rate plan propagation, and review pull-through on the roadmap.",
    bullets: [
      "Beta cohort: APAC-focused operators only",
      "Two-way calendar sync (planned)",
      "Rate plan propagation (planned)",
      "Review pull-through (planned)",
    ],
    syncState: "Beta",
    badgeAccent: "info",
    available: false,
  },
];

const SYNC_FLOW = [
  {
    icon: Calendar,
    title: "Calendar sync",
    description:
      `Bookings, blocks, and availability flow both ways every minute, from ${SITE_CONFIG.name} to every channel and back. Reconciliation handles the conflict cases.`,
  },
  {
    icon: Repeat2,
    title: "Rate sync",
    description:
      "Base rates, length-of-stay rules, and seasonal multipliers propagate across all linked listings. Parity warnings flag drift within minutes.",
  },
  {
    icon: CreditCard,
    title: "Commission tracking",
    description:
      "Per-channel commission percentages tracked into the revenue reports so you can see net margin alongside gross, not just OTA top-line.",
  },
];

const BADGE_STYLE: Record<ChannelCard["badgeAccent"], { bg: string; text: string; border: string }> = {
  success: {
    bg: "color-mix(in srgb, var(--severity-success) 12%, transparent)",
    text: "var(--severity-success)",
    border: "color-mix(in srgb, var(--severity-success) 25%, transparent)",
  },
  info: {
    bg: "color-mix(in srgb, var(--severity-info) 12%, transparent)",
    text: "var(--severity-info)",
    border: "color-mix(in srgb, var(--severity-info) 25%, transparent)",
  },
  warning: {
    bg: "color-mix(in srgb, var(--severity-warning) 12%, transparent)",
    text: "var(--severity-warning)",
    border: "color-mix(in srgb, var(--severity-warning) 25%, transparent)",
  },
};

export default function IntegrationsPage() {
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
            Integrations
          </p>
          <h1 className="mb-6 font-display text-4xl font-normal tracking-tight md:text-6xl">
            One workspace.{" "}
            <span className="italic text-[var(--brand-accent)]">Every channel.</span>
          </h1>
          <p className="text-lg text-[var(--text-secondary)]">
            Native, two-way integrations with the channels short-stay hosts actually use. Calendar
            sync every minute. Rate parity warnings within five.
          </p>
        </div>
      </section>

      {/* Sync flow primer */}
      <section className="px-6 pb-16">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 md:grid-cols-3">
          {SYNC_FLOW.map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.title}
                className="rounded-2xl border border-white/8 bg-[var(--bg-surface)] p-6"
              >
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--brand-accent)]/15 bg-[var(--brand-accent)]/10">
                  <Icon className="h-5 w-5 text-[var(--brand-accent)]" aria-hidden="true" />
                </div>
                <h3 className="mb-2 text-base font-semibold">{s.title}</h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{s.description}</p>
              </div>
            );
          })}
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      {/* Channel cards */}
      <section className="px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <div className="mb-12 text-center">
            <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]">
              Supported channels
            </p>
            <h2 className="font-display text-3xl font-normal tracking-tight md:text-4xl">
              Five live, more on the roadmap
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {CHANNELS.map((c, i) => {
              const badge = BADGE_STYLE[c.badgeAccent];
              return (
                <article
                  key={c.id}
                  className={`relative overflow-hidden rounded-2xl border bg-[var(--bg-surface)] p-6 transition-all duration-300 animate-enter ${
                    c.available
                      ? "border-white/8 hover:border-[var(--brand-accent)]/20 hover:shadow-[0_0_30px_var(--brand-glow)]"
                      : "border-white/6 opacity-90"
                  }`}
                  style={{ animationDelay: `${i * 0.05}s` }}
                  aria-labelledby={`channel-${c.id}-name`}
                >
                  <div className="mb-4 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 id={`channel-${c.id}-name`} className="text-lg font-semibold text-[var(--text-primary)]">
                        {c.name}
                      </h3>
                      <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{c.category}</p>
                    </div>
                    <span
                      className="shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider"
                      style={{
                        background: badge.bg,
                        color: badge.text,
                        borderColor: badge.border,
                      }}
                    >
                      {c.syncState}
                    </span>
                  </div>

                  <p className="mb-4 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {c.description}
                  </p>

                  <ul className="space-y-2">
                    {c.bullets.map((b) => (
                      <li
                        key={b}
                        className="flex items-start gap-2 text-xs text-[var(--text-secondary)]"
                      >
                        <CheckCircle2
                          className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--brand-accent)]"
                          aria-hidden="true"
                        />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      {/* Webhooks / API callout */}
      <section className="px-6 py-16">
        <div className="mx-auto max-w-4xl rounded-2xl border border-white/8 bg-gradient-to-br from-[var(--brand-accent)]/8 via-[var(--bg-surface)] to-[var(--bg-surface)] p-10">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-[auto_1fr] md:items-center">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--brand-accent)]/20 bg-[var(--brand-accent)]/10">
              <Plug className="h-6 w-6 text-[var(--brand-accent)]" aria-hidden="true" />
            </div>
            <div>
              <h2 className="mb-2 font-display text-2xl font-normal tracking-tight md:text-3xl">
                Need a channel we don&apos;t list?
              </h2>
              <p className="mb-5 text-sm text-[var(--text-secondary)] leading-relaxed">
                Enterprise plans include API access plus webhooks for inbound and outbound events.
                Most regional OTAs (HomeAway, MisterB&amp;B, Hostelworld, niche operators) can be
                wired in 1–3 weeks of integration time.
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <Button asChild>
                  <Link href="/contact/">
                    Talk to sales <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button variant="outline" asChild>
                  <Link href="/pricing/">See Enterprise plan</Link>
                </Button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />

      {/* Coverage stat */}
      <section className="px-6 py-16">
        <div className="mx-auto flex max-w-3xl flex-col items-center gap-3 text-center">
          <Globe2 className="h-8 w-8 text-[var(--brand-accent)]" aria-hidden="true" />
          <h2 className="font-display text-2xl font-normal tracking-tight md:text-3xl">
            <span className="text-[var(--brand-accent)]">140+ countries</span> on day one
          </h2>
          <p className="max-w-xl text-sm text-[var(--text-secondary)]">
            Every supported channel is region-agnostic. Multi-currency, multi-language, multi-region
            compliance: first-class throughout the platform.
          </p>
        </div>
      </section>

      <Cta />
      <Footer />
    </main>
  );
}
