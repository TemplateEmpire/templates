"use client";

import { useEffect, useRef, useState } from "react";

import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

interface Testimonial {
  quote: string;
  name: string;
  role: string;
  company: string;
  initials: string;
  accent: string;
}

/* DEMO_CONTENT - fictional personas and companies. Replace with verified
 * customer quotes (with written approval) before publishing. */
const ALL_TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "The best developer experience I've encountered in years. The TypeScript SDK feels like it was written by someone who actually uses TypeScript.",
    name: "Sarah K.",
    role: "Senior Platform Engineer",
    company: "Meridian",
    initials: "SK",
    accent: "var(--brand-accent)",
  },
  {
    quote:
      "We migrated from our homegrown webhook infrastructure in a single weekend. The type safety alone saved us from three production bugs.",
    name: "Alex M.",
    role: "CTO",
    company: "Helio",
    initials: "AM",
    accent: "var(--accent-violet)",
  },
  {
    quote:
      "Our team can see request paths, delivery status, and retries in one place. It feels much calmer than the toolchain we had before.",
    name: "Chris W.",
    role: "Infrastructure Lead",
    company: "Gravity",
    initials: "CW",
    accent: "var(--accent-green)",
  },
  {
    quote:
      "The CLI is incredibly well-designed. Deploy, debug, and iterate without leaving the terminal. Exactly how dev tools should work.",
    name: "Jordan P.",
    role: "Staff Engineer",
    company: "Junipr",
    initials: "JP",
    accent: "var(--accent-amber)",
  },
  {
    quote:
      "Switched from three different services to one. One SDK, one dashboard, zero vendor lock-in. Our ops team finally sleeps at night.",
    name: "Maria L.",
    role: "VP Engineering",
    company: "Beacon",
    initials: "ML",
    accent: "var(--brand-accent)",
  },
  {
    quote: "The webhook signature verification flow is clear enough that our security review finally had fewer follow-up questions.",
    name: "Dev R.",
    role: "Security Lead",
    company: "Anvil",
    initials: "DR",
    accent: "var(--accent-red)",
  },
  {
    quote:
      "Rate limiting, retries, and circuit breaking are all visible in the product surface. We went from prototype to a credible demo in two days.",
    name: "Sam T.",
    role: "Backend Lead",
    company: "Kestrel",
    initials: "ST",
    accent: "var(--accent-violet)",
  },
  {
    quote: "The Go SDK examples feel idiomatic, well-documented, and easy for our backend team to adapt.",
    name: "Nina H.",
    role: "Senior SRE",
    company: "Folio",
    initials: "NH",
    accent: "var(--accent-green)",
  },
  {
    quote: "We evaluated several API platform vendors. This was the only one where onboarding felt coherent from homepage to dashboard.",
    name: "Tom B.",
    role: "Engineering Manager",
    company: "Gridline",
    initials: "TB",
    accent: "var(--brand-accent)",
  },
  {
    quote:
      "The audit log surface made our compliance review much easier to explain. Webhook delivery history is right there alongside API requests.",
    name: "Lisa C.",
    role: "Head of Compliance",
    company: "Pulse",
    initials: "LC",
    accent: "var(--accent-amber)",
  },
  {
    quote: "Structured logs changed how we debug. Finding issues went from scattered screenshots to one readable view.",
    name: "Ray K.",
    role: "DevOps Lead",
    company: "Meridian",
    initials: "RK",
    accent: "var(--accent-violet)",
  },
  {
    quote:
      "The pricing made it easy to start small and grow. We hit Pro tier limits before we hit billing surprises - exactly how it should work.",
    name: "Ava N.",
    role: "Founder",
    company: "Helio",
    initials: "AN",
    accent: "var(--accent-green)",
  },
];

const COLUMNS: Testimonial[][] = [ALL_TESTIMONIALS.slice(0, 4), ALL_TESTIMONIALS.slice(4, 8), ALL_TESTIMONIALS.slice(8, 12)];

const COLUMN_SPEEDS = [0.5, 0.6, 0.4];

function TestimonialCard({ testimonial }: { testimonial: Testimonial }) {
  return (
    <div className="mb-4 flex flex-col gap-4 rounded-xl border border-[var(--border-primary)] bg-[var(--bg-surface)] p-5">
      <span className="font-serif text-4xl leading-none" style={{ color: testimonial.accent, opacity: 0.4 }} aria-hidden="true">
        &ldquo;
      </span>
      <blockquote className="flex-1 text-sm leading-relaxed text-[var(--text-secondary)]">{testimonial.quote}</blockquote>
      <div className="flex items-center gap-3 border-t border-[var(--border-primary)] pt-4">
        <div
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-[var(--bg-deep)]"
          style={{ background: testimonial.accent }}
        >
          {testimonial.initials}
        </div>
        <div>
          <p className="text-sm font-semibold text-[var(--text-primary)]">{testimonial.name}</p>
          <p className="text-xs text-[var(--text-tertiary)]">
            {testimonial.role} &middot; {testimonial.company}
          </p>
        </div>
      </div>
    </div>
  );
}

function MarqueeColumn({ testimonials, speed, paused }: { testimonials: Testimonial[]; speed: number; paused: boolean }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef(0);
  const rafRef = useRef<number>(0);
  const animateRef = useRef<() => void>(() => {});
  const prefersReducedMotion = useRef(false);
  const isNarrow = useRef(false);
  const [hoverPaused, setHoverPaused] = useState(false);

  // When paused (toggle, hover, or focus), simply stop scheduling RAF.
  // Don't poll-via-RAF while paused — that wastes battery on laptops
  // (Copilot review on.
  useEffect(() => {
    animateRef.current = () => {
      if (prefersReducedMotion.current || isNarrow.current) return;

      const el = scrollRef.current;
      if (!el) return;

      offsetRef.current += speed;

      const halfHeight = el.scrollHeight / 2;
      if (offsetRef.current >= halfHeight) {
        offsetRef.current -= halfHeight;
      }

      el.style.transform = `translateY(-${offsetRef.current}px)`;
      rafRef.current = requestAnimationFrame(animateRef.current);
    };
  }, [speed]);

  useEffect(() => {
    const mql = window.matchMedia("(prefers-reduced-motion: reduce)");
    const mobileMql = window.matchMedia("(max-width: 767px)");
    prefersReducedMotion.current = mql.matches;
    isNarrow.current = mobileMql.matches;

    const restart = () => {
      cancelAnimationFrame(rafRef.current);
      if (prefersReducedMotion.current || isNarrow.current) {
        if (scrollRef.current) scrollRef.current.style.transform = "translateY(0)";
        offsetRef.current = 0;
      } else if (paused || hoverPaused) {
        // Stay stopped — pause toggle or hover/focus is active. Animation
        // will resume via the dedicated [paused, hoverPaused] effect below
        // when those flags clear.
      } else {
        rafRef.current = requestAnimationFrame(animateRef.current);
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion.current = e.matches;
      restart();
    };
    const handleMobileChange = (e: MediaQueryListEvent) => {
      isNarrow.current = e.matches;
      restart();
    };

    mql.addEventListener("change", handleMotionChange);
    mobileMql.addEventListener("change", handleMobileChange);

    const onVisibility = () => {
      if (document.hidden) {
        cancelAnimationFrame(rafRef.current);
      } else {
        restart();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    restart();

    return () => {
      mql.removeEventListener("change", handleMotionChange);
      mobileMql.removeEventListener("change", handleMobileChange);
      document.removeEventListener("visibilitychange", onVisibility);
      cancelAnimationFrame(rafRef.current);
    };
  }, [speed, paused, hoverPaused]);

  // Cancel/restart RAF when pause flags toggle. When neither pause is
  // active, restart; when either becomes active, cancel (no idle RAF
  // scheduling — Copilot review).
  useEffect(() => {
    if (prefersReducedMotion.current || isNarrow.current) return;
    if (paused || hoverPaused) {
      cancelAnimationFrame(rafRef.current);
    } else {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(animateRef.current);
    }
  }, [paused, hoverPaused, speed]);

  return (
    <div
      className="relative h-[600px] overflow-hidden"
      onMouseEnter={() => setHoverPaused(true)}
      onMouseLeave={() => setHoverPaused(false)}
      onFocusCapture={() => setHoverPaused(true)}
      onBlurCapture={() => setHoverPaused(false)}
    >
      {/* Top gradient fade */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-24"
        style={{
          background: "linear-gradient(to bottom, var(--bg-deep), transparent)",
        }}
      />

      <div ref={scrollRef} className="will-change-transform">
        {/* Original list — read by screen readers */}
        {testimonials.map((t, i) => (
          <TestimonialCard key={`${t.initials}-orig-${i}`} testimonial={t} />
        ))}
        {/* Cloned copy for seamless loop — hidden from SR to avoid duplicate reading */}
        <div aria-hidden="true">
          {testimonials.map((t, i) => (
            <TestimonialCard key={`${t.initials}-clone-${i}`} testimonial={t} />
          ))}
        </div>
      </div>

      {/* Bottom gradient fade */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-24"
        style={{
          background: "linear-gradient(to top, var(--bg-deep), transparent)",
        }}
      />
    </div>
  );
}

export function Testimonials() {
  const [paused, setPaused] = useState(false);

  return (
    <section
      className="section-offscreen mx-auto max-w-7xl px-4 sm:px-6 lg:px-8"
      style={{
        paddingTop: "var(--space-section-y)",
        paddingBottom: "var(--space-section-y)",
      }}
    >
      <RevealOnScroll variant="fade-up" delayMs={100} className="text-center">
        <p className="text-sm font-medium text-[var(--brand-accent)]">Developers love it</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          Trusted by engineering <span className="text-[var(--brand-accent)]">teams</span>
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-base text-[var(--text-secondary)]">From solo hackers to infrastructure teams at scale.</p>
        <p className="mt-3 text-sm text-[var(--text-tertiary)]">Sample testimonials. These people and companies are invented.</p>
      </RevealOnScroll>

      {/* Pause toggle — controls all marquee columns */}
      <div className="mt-8 hidden justify-center sm:flex">
        <button
          type="button"
          onClick={() => setPaused((v) => !v)}
          aria-pressed={paused}
          className="inline-flex min-h-9 items-center gap-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
        >
          {paused ? "Resume animation" : "Pause animation"}
        </button>
      </div>

      {/* Mobile: static 3-card stack (no marquee — avoids tall auto-scrolling
          column of duplicated DOM on small screens). */}
      <div className="mt-12 space-y-4 sm:hidden">
        {ALL_TESTIMONIALS.slice(0, 3).map((t) => (
          <TestimonialCard key={`mobile-${t.initials}`} testimonial={t} />
        ))}
      </div>

      {/* Tablet: 2 columns */}
      <div className="mt-10 hidden gap-6 sm:grid sm:grid-cols-2 lg:hidden">
        {COLUMNS.slice(0, 2).map((col, i) => (
          <MarqueeColumn key={i} testimonials={col} speed={COLUMN_SPEEDS[i] ?? 0.5} paused={paused} />
        ))}
      </div>

      {/* Desktop: 3 columns */}
      <div className="mt-10 hidden gap-6 lg:grid lg:grid-cols-3">
        {COLUMNS.map((col, i) => (
          <MarqueeColumn key={i} testimonials={col} speed={COLUMN_SPEEDS[i] ?? 0.5} paused={paused} />
        ))}
      </div>
    </section>
  );
}
