/* DEMO_CONTENT
 * Hero section for Locale Travel/Hospitality kit.
 *
 * Visual identity: travel-magazine editorial. The right column is a loose
 * property-postcard collage with passport-style stamps and a dotted
 * itinerary line — the antithesis of the SaaS dashboard mockup the kit's
 * earlier draft . Each postcard pairs a warm
 * gradient back-plate with a white caption strip carrying the property
 * name in Bricolage display, the city, and the rate / occupancy.
 *
 * Replace headline, CTA copy, and channel partner badges before publishing.
 */
"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { Transition } from "motion/react";
import { ArrowRight, Home, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Postcard } from "@/components/ui/postcard";
import { Stamp } from "@/components/ui/stamp";
import { ItineraryLine } from "@/components/ui/itinerary-line";
import { useMotionSafe } from "@/lib/motion";
import { SITE_CONFIG } from "@/lib/site-config";

/* Stagger helper for CSS-first entry classes: returns an inline
 * `animationDelay` style. Reduced-motion is handled by the dedicated
 * `.animate-*` media query in globals.css — no need to gate per-call. */
function staggerDelay(ms: number) {
  return { animationDelay: `${ms}ms` };
}

/* Channel partner badges — text-styled trust strip. Real Airbnb / Booking.com
 * logos are trademarked; we ship the channel names only. Developers integrating
 * with these channels typically have partner-program asset rights and can
 * swap the strings for image components. */
const CHANNEL_BADGES = ["AIRBNB", "BOOKING.COM", "VRBO", "EXPEDIA", "DIRECT"];

/* Property postcards in the right-column collage. Each card carries a
 * different gradient mood so the collage reads as a curated portfolio rather
 * than a tile grid. Pulled from locale-mock-data.ts as a lightweight
 * projection — keeping the hero self-contained avoids hauling the entire
 * mock dataset into the home-page bundle. */
const COLLAGE_CARDS = [
  {
    name: "Tangerine Loft",
    city: "Lisbon",
    country: "PT",
    rate: "€145",
    occupancy: 87,
    gradient: "sunset" as const,
    rotation: -3,
    /* x, y in % of container */
    x: 4,
    y: 6,
    width: 46,
    z: 30,
  },
  {
    name: "Casa Marisol",
    city: "Cascais",
    country: "PT",
    rate: "€420",
    occupancy: 76,
    gradient: "dusk" as const,
    rotation: 2,
    x: 50,
    y: 2,
    width: 46,
    z: 20,
  },
  {
    name: "Bali Sunset",
    city: "Canggu",
    country: "ID",
    rate: "$195",
    occupancy: 84,
    gradient: "tropics" as const,
    rotation: 3,
    x: 2,
    y: 50,
    width: 46,
    z: 25,
  },
  {
    name: "Mistral House",
    city: "Aix-en-Provence",
    country: "FR",
    rate: "€285",
    occupancy: 73,
    gradient: "dawn" as const,
    rotation: -2,
    x: 48,
    y: 54,
    width: 46,
    z: 15,
  },
];

const EASE: Transition["ease"] = [0.22, 1, 0.36, 1];

export function Hero() {
  const isMotionSafe = useMotionSafe();
  const [fontsLoaded, setFontsLoaded] = useState(
    () => typeof document !== "undefined" && !("fonts" in document),
  );

  useEffect(() => {
    if (typeof document === "undefined" || !("fonts" in document)) return;
    const fallback = setTimeout(() => setFontsLoaded(true), 1200);
    document.fonts.ready
      .then(() => {
        clearTimeout(fallback);
        setFontsLoaded(true);
      })
      .catch(() => {
        /* fallback timeout handles font-load failures */
      });
    return () => clearTimeout(fallback);
  }, []);

  /* Postcards land at a non-zero per-card rotation, which plain
   * `animate-scale-in` (lands at `transform: none`) would clobber. Keep
   * them as raw `motion.*` and gate on motion preference. The text
   * column, stamps, and itinerary line — all landing at `transform:
   * none` — were migrated to the CSS `animate-*` utilities (see
   * `.animate-fade-up` in globals.css). */
  function postcardEntry(delay: number, rotation: number) {
    if (!isMotionSafe) return { initial: false } as const;
    return {
      initial: { opacity: 0, scale: 0.9, rotate: rotation - 6 },
      animate: fontsLoaded
        ? { opacity: 1, scale: 1, rotate: rotation }
        : { opacity: 0, scale: 0.9, rotate: rotation - 6 },
      transition: { duration: 0.8, delay, ease: EASE },
    };
  }

  return (
    <section className="relative overflow-hidden min-h-svh pt-16" aria-labelledby="hero-heading">
      {/* Ambient warm tangerine glow — dark mode only; light mode uses a soft tint */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.25, 0.4]} radius={[0.7, 0.55]} intensity={0.18} />
        </div>
        <div className="dark:hidden absolute top-1/3 left-0 h-[500px] w-[600px] rounded-full bg-[var(--brand-accent)] opacity-[0.06] blur-[140px]" />
      </div>

      <div className="mx-auto max-w-7xl px-6">
        <div
          className="grid lg:grid-cols-[1fr_55%] lg:items-center lg:gap-10"
          style={{ minHeight: "calc(100svh - 4rem)" }}
        >
          {/* ── Left: text column ─────────────────────────────────── */}
          {/* Entry animations are pure CSS keyframes (`animate-fade-up`,
              defined in globals.css) — they render in SSR HTML so LCP
              fires at CSS load (~300 ms) instead of waiting for JS
              hydration (~2.5 s). Stagger via inline animationDelay. The
              `fontsLoaded` gate is no longer needed because the CSS
              animation runs in parallel with font loading — at worst the
              text reflows once when the display font swaps in, which is
              the standard `font-display: swap` behaviour. */}
          <div className="py-16 lg:py-20">
            {/* Eyebrow */}
            <div
              className="animate-fade-up mb-6 mt-2 inline-flex items-center gap-2 rounded-full border border-[var(--brand-accent)]/20 bg-[var(--brand-accent)]/8 px-4 py-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)]"
              style={staggerDelay(50)}
            >
              <Home className="h-3.5 w-3.5" aria-hidden="true" />
              Property Management
            </div>

            {/* Headline — staggered in 3 chunks; italic 'seamlessly' leans into Bricolage's editorial italic */}
            <h1
              id="hero-heading"
              className="mb-5 font-display font-normal tracking-tight text-[var(--text-primary)]"
              style={{ fontSize: "clamp(2.75rem, 4vw + 1rem, 5rem)", lineHeight: "1.05" }}
            >
              <span className="animate-fade-up inline-block" style={staggerDelay(150)}>
                Every stay,{" "}
              </span>
              <span
                className="animate-fade-up inline-block italic"
                style={{ ...staggerDelay(280), color: "var(--brand-accent)" }}
              >
                seamlessly
              </span>
              <span className="animate-fade-up inline-block" style={staggerDelay(410)}>
                {" "}managed.
              </span>
            </h1>

            {/* Subheadline */}
            <p
              className="animate-fade-up mb-10 text-[var(--text-secondary)] leading-relaxed"
              style={{
                ...staggerDelay(500),
                maxWidth: "56ch",
                fontSize: "clamp(1.05rem, 1.2vw + 0.5rem, 1.2rem)",
              }}
            >
              {SITE_CONFIG.name} brings multi-property booking, channel sync, guest
              messaging, and revenue analytics into one beautifully unified workspace, built for hosts and hospitality teams.
            </p>

            {/* CTAs */}
            <div
              className="animate-fade-up mb-10 flex flex-wrap items-center gap-4"
              style={staggerDelay(600)}
            >
              <Button size="lg" asChild>
                <Link href="/register/">
                  Start free trial
                  <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/features/">See the features</Link>
              </Button>
            </div>

            {/* Channel partner trust strip */}
            <p
              className="animate-fade-up mb-4 text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-tertiary)]"
              style={staggerDelay(720)}
            >
              Syncs natively with
            </p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5">
              {CHANNEL_BADGES.map((name, i) => (
                <span
                  key={name}
                  className="animate-fade-up text-[10px] font-medium uppercase tracking-[0.18em] text-[var(--text-primary)] opacity-55"
                  style={staggerDelay(780 + i * 40)}
                >
                  {name}
                </span>
              ))}
            </div>
          </div>

          {/* ── Right: property-postcard collage (desktop only) ───── */}
          <div className="hidden lg:block self-center" aria-hidden="true">
            <div
              className="relative w-full"
              style={{
                aspectRatio: "9 / 11",
                maxHeight: "clamp(520px, 68vh, 700px)",
              }}
            >
              {/* Postcards */}
              {COLLAGE_CARDS.map((card, i) => (
                <motion.div
                  key={card.name}
                  {...postcardEntry(0.3 + i * 0.12, card.rotation)}
                  className="absolute"
                  style={{
                    left: `${card.x}%`,
                    top: `${card.y}%`,
                    width: `${card.width}%`,
                    zIndex: card.z,
                  }}
                >
                  <Postcard variant="polaroid" gradient={card.gradient} aspect="4 / 5" flat>
                    {/* Photo-frame area (gradient back-plate) — caption strip below via polaroid bottom-padding */}
                    <div className="relative flex h-full flex-col">
                      <div className="relative flex-1 overflow-hidden rounded-md">
                        {/* Soft inner shadow + city label overlay */}
                        <div
                          className="absolute inset-0"
                          style={{
                            backgroundImage:
                              "linear-gradient(to top, var(--scrim-overlay-strong) 0%, transparent 50%)",
                          }}
                        />
                        <div className="absolute bottom-2 left-2.5 flex items-center gap-1 text-[10px] font-medium uppercase tracking-[0.18em] text-white/95 drop-shadow-sm">
                          <MapPin className="h-2.5 w-2.5" />
                          {card.city}
                          <span className="ml-1 rounded-sm bg-white/20 px-1 py-0.5 text-[8px] font-bold tracking-[0.2em] backdrop-blur-sm">
                            {card.country}
                          </span>
                        </div>
                        {/* Occupancy badge top-right */}
                        <div className="absolute top-2 right-2 rounded-sm bg-white/95 px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-brand-accent-foreground">
                          {card.occupancy}%
                        </div>
                      </div>
                      {/* Caption strip */}
                      <div className="absolute -bottom-7 left-0 right-0 flex items-baseline justify-between px-1">
                        <p
                          className="font-display text-[15px] font-normal leading-tight text-[var(--text-primary)]"
                          style={{ fontFeatureSettings: "'liga' 1, 'dlig' 1" }}
                        >
                          {card.name}
                        </p>
                        <p className="text-[11px] font-semibold tabular-nums text-[var(--brand-accent)]">
                          {card.rate}
                        </p>
                      </div>
                    </div>
                  </Postcard>
                </motion.div>
              ))}

              {/* Floating circular stamp — TONIGHT. Stamp's own
                  `rotation` prop tilts the inner SVG, so the parent
                  wrapper lands at `transform: none` — safe for the
                  plain `animate-fade-up` keyframe. */}
              <div
                className="animate-fade-up absolute"
                style={{ ...staggerDelay(950), left: "39%", top: "38%", zIndex: 40 }}
              >
                <Stamp
                  label="Tonight"
                  sub="73% OCC"
                  variant="circle"
                  tone="accent"
                  rotation={-8}
                />
              </div>

              {/* Itinerary line connecting Lisbon → Cascais. The wrapper
                  ends at a fixed `rotate(8deg)`, so we can't use
                  `.animate-fade-up` (translateY would clobber the
                  rotation). `.animate-fade-in` animates opacity only,
                  leaves the wrapper's `transform: rotate(8deg)` intact,
                  and inherits the global `(prefers-reduced-motion: reduce)`
                  override from globals.css — no per-element gate needed. */}
              <div
                className="animate-fade-in absolute"
                style={{
                  left: "32%",
                  top: "22%",
                  width: "20%",
                  transform: "rotate(8deg)",
                  zIndex: 18,
                  animationDelay: "1050ms",
                }}
              >
                <ItineraryLine orientation="horizontal" length="100%" />
              </div>

              {/* Floating ROI rectangular stamp — bottom-right */}
              <div
                className="animate-fade-up absolute"
                style={{ ...staggerDelay(1200), left: "52%", top: "82%", zIndex: 40 }}
              >
                <Stamp
                  label="+22% revenue"
                  sub="vs prior period"
                  variant="rect"
                  tone="success"
                  rotation={3}
                />
              </div>

              {/* Hours-saved stamp — top-left overlap */}
              <div
                className="animate-fade-up absolute"
                style={{ ...staggerDelay(1300), left: "1%", top: "44%", zIndex: 40 }}
              >
                <Stamp label="3 hrs/day" sub="saved" variant="rect" tone="info" rotation={-5} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom fade */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-[var(--bg-deep)] to-transparent"
        aria-hidden="true"
      />
    </section>
  );
}
