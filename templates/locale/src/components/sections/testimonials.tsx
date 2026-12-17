/* DEMO_CONTENT
 * Testimonials — fictitious hosts and operators, DEMO data only.
 * Replace before publishing.
 *
 * Visual identity: travel-magazine review wall. Each testimonial is a
 * polaroid-framed Postcard with a slight rotation, an editorial italic
 * quote, host + property metadata, and a country-flag stamp top-right.
 * The lead testimonial sits at the top as an oversized featured
 * postcard with a passport-stamp cluster for the wordmark + role. The
 * earlier draft used a marquee — replaced
 * here for the static-elegant editorial posture per the kit spec.
 *
 * Server Component — renders static markup only; the scroll-triggered
 * entrance animation is isolated inside <RevealOnScroll> (the only client
 * boundary in this subtree), so this file does NOT need `"use client"`.
 */
import { Quote } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Postcard } from "@/components/ui/postcard";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { Stamp } from "@/components/ui/stamp";
import { flagEmoji } from "@/lib/locale-mock-data";
import { SITE_CONFIG } from "@/lib/site-config";
import type { CSSProperties } from "react";

/* [DEMO_CONTENT: every testimonial below is fictitious — replace before publishing] */
const LEAD_TESTIMONIAL = {
  quote: `${SITE_CONFIG.name} added 22% to our revenue without us raising a single base rate. Channel-mix shift, lead-time curves, and a unified inbox. That's the entire stack we'd been duct-taping together for years.`,
  name: "Marisol Ferreira",
  role: "Portfolio Operations Director",
  firm: "Quinta Group",
  area: "14 properties · Cascais & Sintra, Portugal",
  countryCode: "PT",
};

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  firm: string;
  area: string;
  countryCode: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "Two-way calendar sync that actually works. We had two double bookings in a year before, zero in the eight months since switching.",
    name: "Tobias Reinhardt",
    role: "Sole host",
    firm: "Reinhardt Bothy",
    area: "1 property · Reykjavik",
    countryCode: "IS",
  },
  {
    quote:
      "The unified inbox saved us hiring a third coordinator. One thread per guest across Airbnb, Booking, and our direct site. No more tab-flicking.",
    name: "Hana Tanigawa",
    role: "Operations Manager",
    firm: "Mizu Vacation",
    area: "9 properties · Kyoto & Osaka",
    countryCode: "JP",
  },
  {
    quote: `We migrated 47 listings into ${SITE_CONFIG.name} in a weekend. Channel reconciliation flagged three rate-parity drifts we'd been carrying for months.`,
    name: "Felix Brandão",
    role: "Co-founder",
    firm: "Atlas Stays",
    area: "47 properties · 6 cities",
    countryCode: "BR",
  },
  {
    quote:
      "The housekeeping board is the difference between five-star reviews and refund threads. Our turnover team coordinates from one screen now.",
    name: "Imani Nakuru",
    role: "Owner",
    firm: "Coral Reef Suites",
    area: "8 villas · Canggu, Bali",
    countryCode: "ID",
  },
  {
    quote:
      "RevPAR up 18%, ADR up 9%, and I sleep through the night now. The lead-time pricing curves do work I used to do by hand on a Sunday evening.",
    name: "Esperanza Vargas",
    role: "Director of Hospitality",
    firm: "Querencia Casas",
    area: "12 villas · Tulum & Sayulita",
    countryCode: "MX",
  },
  {
    quote:
      "Running 4 hostels across two cities was chaos. The status board, channel sync, and bulk reassign feature paid for the subscription in week two.",
    name: "Mikael Tornberg",
    role: "Founder",
    firm: "Aurora Hostel Group",
    area: "4 hostels · Reykjavik & Tromsø",
    countryCode: "NO",
  },
  {
    quote:
      "The guest messaging templates with property variables are quietly brilliant. Review scores lifted from 4.71 to 4.86 in the first quarter.",
    name: "Olamide Adelaja",
    role: "Multi-property host",
    firm: "Lekki Coastal Stays",
    area: "6 properties · Lagos coastline",
    countryCode: "NG",
  },
  {
    quote:
      "Rate parity warnings caught a Booking.com pricing drift within minutes. That alert alone has saved more than the annual cost of the platform.",
    name: "Aurélie Lemercier",
    role: "Boutique Hotel Manager",
    firm: "Hôtel des Lavandes",
    area: "11 rooms · Aix-en-Provence",
    countryCode: "FR",
  },
];

/* Gradient + rotation pattern — varied per card so the wall reads as
 * pinned-by-hand rather than CSS-gridded. */
const VARIANTS: Array<{
  gradient: "sunset" | "dawn" | "dusk" | "tropics" | "midnight";
  rotation: number;
}> = [
  { gradient: "sunset", rotation: -1.5 },
  { gradient: "dawn", rotation: 1.5 },
  { gradient: "dusk", rotation: -1 },
  { gradient: "tropics", rotation: 2 },
  { gradient: "sunset", rotation: -2 },
  { gradient: "midnight", rotation: 1 },
  { gradient: "dawn", rotation: -1 },
  { gradient: "dusk", rotation: 1.5 },
];

function ReviewCard({ t, variant, index }: { t: Testimonial; variant: (typeof VARIANTS)[number]; index: number }) {
  const flag = flagEmoji(t.countryCode);
  return (
    <div
      style={{
        "--card-rotation": `${variant.rotation}deg`,
        animationDelay: `${(index % 4) * 70}ms`,
      } as CSSProperties}
      className="animate-fade-in group hover:[transform:rotate(0deg)_translateY(-4px)] [transform:rotate(var(--card-rotation))] transition-transform duration-500"
    >
      <Postcard variant="polaroid" gradient={variant.gradient} flat>
        <div className="relative flex flex-col gap-4 p-1">
          {/* Country flag stamp top-right */}
          <div
            className="absolute -top-2 -right-2 flex h-8 w-8 items-center justify-center rounded-full border-2 bg-white text-base shadow-sm"
            style={{ borderColor: "var(--brand-accent)", transform: "rotate(8deg)" }}
            aria-label={t.countryCode}
          >
            {flag}
          </div>

          {/* Quote area */}
          <Quote
            className="h-5 w-5 opacity-40"
            style={{ color: "var(--brand-accent-text)" }}
            aria-hidden="true"
          />
          <blockquote
            className="text-sm italic leading-relaxed text-[var(--text-secondary)]"
            style={{ fontFamily: "var(--font-bricolage), Georgia, serif", fontFeatureSettings: "'liga' 1, 'dlig' 1" }}
          >
            &ldquo;{t.quote}&rdquo;
          </blockquote>

          {/* Caption strip */}
          <div className="mt-1 border-t border-white/8 pt-3">
            <p className="text-sm font-semibold text-[var(--text-primary)]">{t.name}</p>
            <p className="text-xs text-[var(--text-tertiary)]">
              {t.role} · {t.firm}
            </p>
            <p className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[var(--text-tertiary)] opacity-70">
              {t.area}
            </p>
          </div>
        </div>
      </Postcard>
    </div>
  );
}

export function Testimonials() {
  const leadFlag = flagEmoji(LEAD_TESTIMONIAL.countryCode);

  return (
    <section
      className="section-offscreen relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
      aria-labelledby="testimonials-heading"
    >
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.5]} radius={[0.9, 0.6]} intensity={0.08} />
        </div>
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <RevealOnScroll variant="fade-up" className="mx-auto mb-12 max-w-2xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--brand-accent-text)]">
            The reviews wall
          </p>
          <h2
            id="testimonials-heading"
            className="mb-4 font-display font-normal tracking-tight text-[var(--text-primary)]"
            style={{
              fontSize: "clamp(1.8rem, 3vw + 0.5rem, 3rem)",
              fontFeatureSettings: "'liga' 1, 'dlig' 1",
            }}
          >
            {/* [DEMO_CONTENT: "50,000+ properties" is illustrative — replace with verified figure or remove] */}
            Trusted by{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              50,000+ properties
            </span>
          </h2>
          <p
            className="text-[var(--text-secondary)] leading-relaxed"
            style={{ fontSize: "clamp(0.95rem, 1vw + 0.5rem, 1.125rem)" }}
          >
            From sole hosts to multi-city operators, {SITE_CONFIG.name} adapts to how you run.
          </p>
          <p className="mt-4 text-sm text-[var(--text-tertiary)]">Sample testimonials. These people and companies are invented.</p>
        </RevealOnScroll>

        {/* Lead testimonial — featured polaroid */}
        <RevealOnScroll
          variant="fade-up"
          delayMs={120}
          className="mx-auto mb-16 max-w-3xl"
        >
          <Postcard variant="polaroid" gradient="sunset" flat>
            <div className="relative flex flex-col gap-5 p-3 md:flex-row md:items-center md:gap-8">
              {/* Lead-stamp cluster */}
              <div className="flex shrink-0 items-center gap-3 md:flex-col md:items-start">
                <Stamp
                  label="Featured"
                  sub="HOST · 2026"
                  variant="circle"
                  tone="accent"
                  rotation={-7}
                />
                <div
                  className="flex h-10 w-10 items-center justify-center rounded-full border-2 bg-white text-lg shadow-sm"
                  style={{ borderColor: "var(--brand-accent)", transform: "rotate(6deg)" }}
                  aria-label={LEAD_TESTIMONIAL.countryCode}
                >
                  {leadFlag}
                </div>
              </div>

              <div className="flex-1">
                <Quote
                  className="mb-3 h-7 w-7 opacity-30"
                  style={{ color: "var(--brand-accent-text)" }}
                  aria-hidden="true"
                />
                <blockquote
                  className="font-display font-normal italic text-[var(--text-primary)]"
                  style={{
                    fontSize: "clamp(1.15rem, 1.6vw + 0.5rem, 1.55rem)",
                    lineHeight: "1.45",
                    fontFeatureSettings: "'liga' 1, 'dlig' 1",
                  }}
                >
                  &ldquo;{LEAD_TESTIMONIAL.quote}&rdquo;
                </blockquote>
                <div className="mt-5 border-t border-white/8 pt-4">
                  <p className="text-base font-semibold text-[var(--text-primary)]">
                    {LEAD_TESTIMONIAL.name}
                  </p>
                  <p className="text-sm text-[var(--text-tertiary)]">
                    {LEAD_TESTIMONIAL.role} · {LEAD_TESTIMONIAL.firm}
                  </p>
                  <p className="mt-1 text-xs font-medium uppercase tracking-[0.16em] text-[var(--text-tertiary)] opacity-70">
                    {LEAD_TESTIMONIAL.area}
                  </p>
                </div>
              </div>
            </div>
          </Postcard>
        </RevealOnScroll>

        {/* Review wall — masonry-style grid */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
          {TESTIMONIALS.map((t, i) => (
            <ReviewCard
              key={`${t.firm}-${i}`}
              t={t}
              variant={VARIANTS[i % VARIANTS.length] ?? VARIANTS[0]!}
              index={i}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
