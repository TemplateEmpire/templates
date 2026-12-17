/*
 * DEMO_CONTENT
 * Testimonials — fictitious law firms, DEMO data only. Replace before
 * publishing. Lead testimonial sits at the top; below is a 2-column
 * upward-scrolling marquee.
 *
 * Entry animations (section header + lead testimonial) use <RevealOnScroll>. The
 * marquee itself is runtime-state animation (rAF translateY loop,
 * visibility-pausable, IntersectionObserver-gated) so it stays in JS — but uses
 * no Motion runtime.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { Pause, Play, Quote } from "lucide-react";
import { useMotionPreference } from "@/hooks/use-motion-preference";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { SITE_CONFIG } from "@/lib/site-config";

/* [DEMO_CONTENT: all testimonials below are fictitious — replace with real quotes before publishing] */
const LEAD_TESTIMONIAL = {
  quote: `${SITE_CONFIG.name} cut our billing cycle from two weeks to two days. The LEDES export alone paid for the subscription in the first month, before we'd even touched the matter pipeline.`,
  name: "Sarah Whitmore",
  role: "Managing Partner",
  firm: "Whitmore & Associates",
  firmWordmark: "WHITMORE & ASSOCIATES",
  area: "Commercial Litigation · London",
};

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  firm: string;
  initials: string;
  area: string;
}

const TESTIMONIALS: Testimonial[] = [
  {
    quote: "Finally a practice management tool that doesn't require a three-day onboarding. My team was running live matters on day one.",
    name: "David Chen",
    role: "Principal",
    firm: "Chen IP Law",
    initials: "DC",
    area: "Intellectual Property",
  },
  {
    quote: "The deadline countdown in the Kanban is the single best feature I've seen in any legal tech product. Nothing slips anymore.",
    name: "Amara Osei",
    role: "Head of Litigation",
    firm: "Osei Blackwell LLP",
    initials: "AO",
    area: "Litigation",
  },
  {
    quote: `We moved from a spreadsheet and a shared drive to ${SITE_CONFIG.name} in a weekend. The document vault with version history is indispensable.`,
    name: "Marcus Reid",
    role: "Sole Practitioner",
    firm: "Reid Family Law",
    initials: "MR",
    area: "Family Law",
  },
  {
    quote: "Conflict checking that actually works. Ran our entire client list on import and caught two conflicts we hadn't noticed.",
    name: "Julia Hartmann",
    role: "Partner",
    firm: "Hartmann Corporate",
    initials: "JH",
    area: "Corporate M&A",
  },
  {
    quote: "The profitability reports showed us which matter types were dragging down our realisation rate. That insight changed how we price.",
    name: "Thomas Brennan",
    role: "CFO",
    firm: "Brennan & Park LLP",
    initials: "TB",
    area: "Real Estate",
  },
  {
    quote: "The time-tracking timer is just present enough to nudge, never enough to nag. We've recovered 4 billable hours per lawyer per week.",
    name: "Elena Vasquez",
    role: "Managing Partner",
    firm: "Vasquez & Reyes",
    initials: "EV",
    area: "Immigration",
  },
  {
    quote: "Court calendar integration with deadline cascading is what convinced us. One missed filing date used to mean panic. Now it's just a notification.",
    name: "Patrick O'Sullivan",
    role: "Senior Associate",
    firm: "Hughes O'Sullivan LLP",
    initials: "PO",
    area: "Civil Litigation",
  },
  {
    quote: "Our trust accounting passed audit on the first try after switching. The reconciliation tools are properly built, not bolted on like our old system.",
    name: "Rebecca Nakamura",
    role: "Office Manager",
    firm: "Nakamura Law Group",
    initials: "RN",
    area: "Estate Planning",
  },
];

const COLUMNS: [Testimonial[], Testimonial[]] = [
  TESTIMONIALS.filter((_, i) => i % 2 === 0),  // 0, 2, 4, 6
  TESTIMONIALS.filter((_, i) => i % 2 === 1),  // 1, 3, 5, 7
];

function TestimonialCard({ t }: { t: Testimonial }) {
  return (
    <div className="mb-4">
      <div className="group relative flex flex-col rounded-2xl border border-tint/6 bg-(--bg-surface) p-6 transition-all duration-300 hover:border-(--brand-accent)/20">
        {/* Hover glow */}
        <div
          className="pointer-events-none absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
          style={{ background: "radial-gradient(ellipse at top left, var(--brand-glow), transparent 70%)" }}
          aria-hidden="true"
        />

        <Quote
          className="mb-4 h-6 w-6 opacity-30"
          style={{ color: "var(--brand-accent-text)" }}
          aria-hidden="true"
        />

        <blockquote className="mb-6 flex-1 text-sm text-(--text-secondary) leading-relaxed">
          &ldquo;{t.quote}&rdquo;
        </blockquote>

        <div className="flex items-center gap-3">
          <div className="shrink-0 rounded border border-(--border-primary) bg-(--bg-elevated) px-2 py-1">
            <span className="text-[9px] font-semibold uppercase tracking-[0.14em] text-(--text-primary) opacity-65 whitespace-nowrap">
              {t.firm}
            </span>
          </div>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-(--text-primary)">{t.name}</p>
            <p className="truncate text-xs text-(--text-tertiary)">{t.role}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function MarqueeColumn({
  items,
  speed = 0.5,
  disabled = false,
  height,
}: {
  items: Testimonial[];
  speed?: number;
  disabled?: boolean;
  height: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const ref = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);

  useEffect(() => {
    if (disabled) return;
    const el = ref.current;
    const container = containerRef.current;
    if (!el || !container) return;

    let animationId = 0;
    let cancelled = false;
    let isIntersecting = true;
    let isDocumentVisible = document.visibilityState !== "hidden";

    const canRun = () => !cancelled && isIntersecting && isDocumentVisible;

    const animate = () => {
      animationId = 0;
      if (!canRun()) return;
      offsetRef.current += speed;
      const halfHeight = el.scrollHeight / 2;
      if (offsetRef.current >= halfHeight) offsetRef.current = 0;
      el.style.transform = `translateY(-${offsetRef.current}px)`;
      start();
    };

    function start() {
      if (animationId || !canRun()) return;
      animationId = requestAnimationFrame(animate);
    }

    function stop() {
      if (!animationId) return;
      cancelAnimationFrame(animationId);
      animationId = 0;
    }

    function syncLoop() {
      if (canRun()) start();
      else stop();
    }

    const handleVisibilityChange = () => {
      isDocumentVisible = document.visibilityState !== "hidden";
      syncLoop();
    };

    let observer: IntersectionObserver | null = null;
    if ("IntersectionObserver" in window) {
      isIntersecting = false;
      observer = new IntersectionObserver(([entry]) => {
        isIntersecting = entry?.isIntersecting ?? false;
        syncLoop();
      });
      observer.observe(container);
    }

    document.addEventListener("visibilitychange", handleVisibilityChange);
    syncLoop();

    return () => {
      cancelled = true;
      stop();
      observer?.disconnect();
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [speed, disabled]);

  const doubled = [...items, ...items];

  return (
    <div ref={containerRef} className="relative overflow-hidden" style={{ height }}>
      <div ref={ref}>
        {doubled.map((t, i) => (
          <TestimonialCard key={`${t.initials}-${i}`} t={t} />
        ))}
      </div>
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-20"
        style={{ background: "linear-gradient(to bottom, var(--bg-deep), transparent)" }}
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-20"
        style={{ background: "linear-gradient(to top, var(--bg-deep), transparent)" }}
        aria-hidden="true"
      />
    </div>
  );
}

export function Testimonials() {
  const { motionEnabled } = useMotionPreference();
  const [paused, setPaused] = useState(false);
  // Defer motion-dependent DOM-shape decisions until after mount so SSR and
  // the first client render agree on the rendered tree (React #418 guard).
  // Treating motion as "off" until mount keeps the static SSR markup as the
  // source of truth, and the pause control mounts on the next commit if
  // eligible.
  const [mounted, setMounted] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe hydration gate
  useEffect(() => setMounted(true), []);
  const motionActive = mounted && motionEnabled;

  const animationDisabled = !motionEnabled || paused;

  return (
    <section
      className="relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
      aria-labelledby="testimonials-heading"
    >
      {/* Background glow */}
      <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.5]} radius={[0.9, 0.6]} intensity={0.08} />
        </div>
      </div>

      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <RevealOnScroll variant="fade-up" className="mx-auto mb-14 max-w-2xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Testimonials
          </p>
          <h2
            id="testimonials-heading"
            className="mb-4 font-display font-normal tracking-tight text-(--text-primary)"
            style={{ fontSize: "clamp(1.8rem, 3vw + 0.5rem, 3rem)" }}
          >
            What{" "}
            <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
              law firms say
            </span>
          </h2>
          <p className="text-(--text-secondary)" style={{ fontSize: "clamp(0.95rem, 1vw + 0.5rem, 1.125rem)" }}>
            Sample testimonials. These people and companies are invented.
          </p>
        </RevealOnScroll>

        {/* Lead testimonial — oversized, full-width */}
        <RevealOnScroll
          variant="fade-up"
          delayMs={120}
          className="mb-8 overflow-hidden rounded-2xl border border-tint/8 bg-(--bg-surface)"
        >
          <div className="flex">
            <div
              className="w-1 shrink-0 rounded-l-2xl"
              style={{ background: "var(--brand-accent)" }}
              aria-hidden="true"
            />
            <div className="flex flex-col gap-6 px-8 py-8 md:flex-row md:items-center md:gap-12">
              <blockquote className="flex-1">
                <Quote
                  className="mb-4 h-7 w-7 opacity-30"
                  style={{ color: "var(--brand-accent-text)" }}
                  aria-hidden="true"
                />
                <p
                  className="font-display font-normal italic text-(--text-primary) leading-snug"
                  style={{ fontSize: "clamp(1.2rem, 1.8vw + 0.5rem, 1.65rem)" }}
                >
                  &ldquo;{LEAD_TESTIMONIAL.quote}&rdquo;
                </p>
              </blockquote>

              <div className="md:w-52 md:shrink-0">
                <p
                  className="mb-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-(--text-primary)"
                  style={{ fontFamily: "var(--font-dm-serif-display), ui-serif, Georgia, serif" }}
                >
                  {LEAD_TESTIMONIAL.firmWordmark}
                </p>
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-bold"
                    style={{
                      background: "color-mix(in oklch, var(--brand-accent) 15%, transparent)",
                      color: "var(--brand-accent-text)",
                      border: "1px solid var(--brand-accent)",
                    }}
                  >
                    {LEAD_TESTIMONIAL.name.split(" ").map((n) => n[0]).join("")}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-(--text-primary)">{LEAD_TESTIMONIAL.name}</p>
                    <p className="text-xs text-(--text-tertiary)">{LEAD_TESTIMONIAL.role}</p>
                    <p className="mt-0.5 text-xs text-(--text-tertiary)">{LEAD_TESTIMONIAL.area}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </RevealOnScroll>

        {/* Marquee controls — desktop only */}
        {motionActive && (
          <div className="mb-4 hidden justify-end sm:flex">
            <button
              type="button"
              onClick={() => setPaused((p) => !p)}
              aria-pressed={paused}
              aria-label={paused ? "Play testimonial wall" : "Pause testimonial wall"}
              className="inline-flex items-center gap-1.5 rounded-full border border-tint/10 bg-(--bg-surface) px-3 py-1.5 text-xs text-(--text-secondary) transition-colors hover:border-(--brand-accent)/30 hover:text-(--text-primary)"
            >
              {paused ? <Play className="h-3 w-3" aria-hidden="true" /> : <Pause className="h-3 w-3" aria-hidden="true" />}
              {paused ? "Play" : "Pause"}
            </button>
          </div>
        )}

        {/* Mobile: static stack */}
        <div className="space-y-4 sm:hidden">
          {TESTIMONIALS.slice(0, 4).map((t) => (
            <TestimonialCard key={`mobile-${t.initials}`} t={t} />
          ))}
        </div>

        {/* Desktop: 2-column upward marquee, or static fallback */}
        {animationDisabled ? (
          <div className="hidden gap-4 sm:grid sm:grid-cols-2">
            {TESTIMONIALS.map((t) => (
              <TestimonialCard key={`static-${t.initials}`} t={t} />
            ))}
          </div>
        ) : (
          <div className="hidden gap-4 sm:grid sm:grid-cols-2">
            <MarqueeColumn items={COLUMNS[0]} speed={0.4} height="clamp(420px, 60vh, 580px)" />
            <MarqueeColumn items={COLUMNS[1]} speed={0.55} height="clamp(420px, 60vh, 580px)" />
          </div>
        )}
      </div>
    </section>
  );
}
