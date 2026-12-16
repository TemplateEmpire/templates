/* DEMO_CONTENT
 * Testimonials section for Tendholt — Service Business CRM.
 * All testimonials are fictional demo data. Replace with real client quotes before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Star } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { BRAND, DURATION, STAGGER } from "@/lib/tokens";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SpotlightCard } from "@/components/ui/spotlight-card";

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  initials: string;
  color: string;
  stars: 4 | 5;
}

/* DEMO_CONTENT — fictional testimonials */
const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "I was spending 6+ hours a week on admin. Now it's under an hour. Tendholt paid for itself in the first week.",
    name: "Priya S.",
    role: "Massage therapist · London",
    initials: "PS",
    color: "5E9E64",
    stars: 5,
  },
  {
    quote:
      "My clients love being able to book themselves at midnight. And the automatic reminders mean I almost never get a no-show now.",
    name: "Marcus T.",
    role: "Personal trainer · Manchester",
    initials: "MT",
    color: "72B878",
    stars: 5,
  },
  {
    quote:
      "The loyalty badges are a small thing but my regular clients go wild for them. It makes them feel like VIPs.",
    name: "Aisha K.",
    role: "Hair stylist · Birmingham",
    initials: "AK",
    color: "8FC78F",
    stars: 5,
  },
  {
    quote:
      "Switching from pen-and-paper to Tendholt was terrifying. Within a week I was completely won over. So clean and easy.",
    name: "Tom F.",
    role: "Dog groomer · Bristol",
    initials: "TF",
    color: "60A668",
    stars: 5,
  },
  {
    quote:
      "The payments feature alone is worth it. No more chasing invoices or having awkward payment conversations.",
    name: "Nina B.",
    role: "Home cleaner · Edinburgh",
    initials: "NB",
    color: "7FC682",
    stars: 5,
  },
  {
    quote:
      "I used to have four different apps to manage what Tendholt does in one. Game-changer for someone running a one-person business.",
    name: "Carlos M.",
    role: "Personal chef · Leeds",
    initials: "CM",
    color: "84BC86",
    stars: 5,
  },
] as const;

/*
 * The non-null assertion is safe because TESTIMONIALS is a fixed six-element
 * literal defined directly above.
 */
const LEAD_TESTIMONIAL: Testimonial = TESTIMONIALS[0]!;
const SUPPORTING_TESTIMONIALS: readonly Testimonial[] = TESTIMONIALS.slice(1);

function StarRating({ count }: { count: 4 | 5 }) {
  return (
    <div className="flex gap-0.5" aria-label={`${count} out of 5 stars`} role="img">
      {Array.from({ length: 5 }, (_, i) => (
        <Star
          key={i}
          aria-hidden="true"
          className={`h-4 w-4 ${i < count ? "fill-amber-400 text-amber-400" : "text-tint/15"}`}
        />
      ))}
    </div>
  );
}

export function Testimonials() {
  const sectionRef = useRef<HTMLElement>(null);
  const headerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<HTMLUListElement>(null);

  useGSAP(
    () => {
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      gsap.from(headerRef.current, {
        y: 32,
        duration: DURATION.slow,
        ease: "power3.out",
        scrollTrigger: { trigger: headerRef.current, start: "top 88%", once: true },
      });

      if (!cardsRef.current) return;
      const cards = gsap.utils.toArray<HTMLElement>(cardsRef.current.children);
      gsap.from(cards, {
        y: 40,
        duration: DURATION.smooth,
        stagger: STAGGER.base,
        ease: "power3.out",
        scrollTrigger: { trigger: cardsRef.current, start: "top 88%", once: true },
      });
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef}
      className="page-section relative overflow-hidden px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 9rem)", paddingBottom: "clamp(4rem, 8vh, 9rem)" }}
      aria-labelledby="testimonials-heading"
    >
      {/* Glow */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 hidden dark:block"
        aria-hidden="true"
      >
        <AmbientGlow color={BRAND.glow.glowColor} bg={BRAND.glow.glowBg} centre={[0.5, 0.55]} radius={[0.85, 0.6]} intensity={0.28} />
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div ref={headerRef} className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            What businesses say
          </p>
          <h2
            id="testimonials-heading"
            className="mb-4 font-display text-4xl font-semibold tracking-tight text-(--text-primary) md:text-5xl"
          >
            What independent businesses say
          </h2>
          <p className="text-lg text-(--text-secondary)">
            From solo traders to growing studios, here&apos;s what Tendholt users have to say.
          </p>
        </div>

        {/*
         * Lead testimonial — one big quote sets the rhythm before the
         * supporting five. Per the audit, same content as the previous
         * 6-card grid, very different visual cadence.
         */}
        <SpotlightCard className="mb-8 grid gap-8 rounded-3xl border border-tint/8 bg-(--bg-elevated) p-8 shadow-[var(--card-shadow)] md:grid-cols-[1fr_auto] md:items-center md:p-12">
          <div className="flex flex-col gap-5">
            <StarRating count={LEAD_TESTIMONIAL.stars} />
            <blockquote className="font-display text-2xl font-medium leading-snug text-(--text-primary) md:text-3xl">
              &ldquo;{LEAD_TESTIMONIAL.quote}&rdquo;
            </blockquote>
          </div>
          <footer className="flex items-center gap-4 md:flex-col md:items-end md:gap-3 md:text-right">
            <div
              className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full text-base font-bold text-[oklch(0.16_0.03_130)]"
              style={{ backgroundColor: `#${LEAD_TESTIMONIAL.color}` }}
              aria-hidden="true"
            >
              {LEAD_TESTIMONIAL.initials}
            </div>
            <div>
              <p className="text-base font-semibold text-(--text-primary)">{LEAD_TESTIMONIAL.name}</p>
              <p className="text-sm text-(--text-tertiary)">{LEAD_TESTIMONIAL.role}</p>
            </div>
          </footer>
        </SpotlightCard>

        {/* Supporting row — tighter cards in a wider grid */}
        <ul ref={cardsRef} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {SUPPORTING_TESTIMONIALS.map((t) => (
            <li key={t.name}>
              <SpotlightCard className="flex h-full flex-col gap-3 rounded-2xl border border-tint/8 bg-(--bg-elevated) p-5 shadow-[var(--card-shadow)]">
                <StarRating count={t.stars} />
                <blockquote className="flex-1 text-sm leading-relaxed text-(--text-primary)">
                  &ldquo;{t.quote}&rdquo;
                </blockquote>
                <footer className="flex items-center gap-2.5">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[10px] font-bold text-[oklch(0.16_0.03_130)]"
                    style={{ backgroundColor: `#${t.color}` }}
                    aria-hidden="true"
                  >
                    {t.initials}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-semibold text-(--text-primary)">{t.name}</p>
                    <p className="truncate text-[11px] text-(--text-tertiary)">{t.role}</p>
                  </div>
                </footer>
              </SpotlightCard>
            </li>
          ))}
        </ul>

        <p className="mt-10 text-center text-sm text-(--text-secondary)">
          Sample testimonials. These people and companies are invented.
        </p>
      </div>
    </section>
  );
}
