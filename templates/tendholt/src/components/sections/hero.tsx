/* DEMO_CONTENT
 * Hero section for Tendholt — Service Business CRM.
 * Replace all copy, stats, and calendar data with your own before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap, SplitText } from "@/lib/gsap";
import { ArrowRight, Calendar, CheckCircle, Clock, Star, Users } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { LogoTicker } from "@/components/ui/logo-ticker";
import { Magnetic } from "@/components/ui/magnetic";
import { BRAND, DURATION, STAGGER } from "@/lib/tokens";
import { useCountUp } from "@/hooks/use-count-up";

// Demo mode links the second button to the sample dashboard.
const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

// ── Calendar preview mock data ────────────────────────────────────────
const CALENDAR_DAY = "Today, Thu 14";
const APPOINTMENTS = [
  { time: "9:00", client: "Sarah M.", service: "Deep Tissue", duration: 60, status: "confirmed" },
  { time: "10:15", client: "James T.", service: "Swedish", duration: 45, status: "confirmed" },
  { time: "11:30", client: "Priya K.", service: "Hot Stone", duration: 75, status: "unconfirmed" },
  { time: "14:00", client: "Leo B.", service: "Sports", duration: 60, status: "confirmed" },
  { time: "15:30", client: "Open slot", service: "", duration: 60, status: "available" },
  { time: "16:30", client: "Emma R.", service: "Aromatherapy", duration: 45, status: "confirmed" },
] as const;

// ── Integration logos ────────────────────────────────────────────────
const INTEGRATION_LOGOS = [
  { name: "Google Calendar" },
  { name: "Stripe" },
  { name: "WhatsApp" },
  { name: "Mailchimp" },
  { name: "Xero" },
  { name: "Zapier" },
  { name: "Google Meet" },
  { name: "Slack" },
] as const;

// ── Calendar preview card ────────────────────────────────────────────
function CalendarPreview() {
  return (
    <div className="relative w-full max-w-[400px] overflow-hidden rounded-2xl border border-tint/12 bg-gradient-to-b from-(--bg-elevated) to-(--bg-surface) backdrop-blur-sm">
      {/* Browser-chrome strip — three traffic-light dots + faux URL.
          Reads as "this is a real product screenshot" rather than a
          decorative panel. */}
      <div className="flex items-center gap-3 border-b border-tint/8 px-4 py-2.5">
        <div className="flex items-center gap-1.5" aria-hidden="true">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--vis-os-close)]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--vis-os-min)]/80" />
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--vis-os-max)]/80" />
        </div>
        <div className="flex flex-1 items-center justify-center">
          <span className="rounded-md bg-white/[0.04] px-2.5 py-0.5 text-[10px] font-medium text-(--text-tertiary)">
            tendholt.example/calendar
          </span>
        </div>
        <div className="w-[42px]" aria-hidden="true" />
      </div>

      {/* Header */}
      <div className="flex items-center justify-between border-b border-tint/8 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-md bg-(--brand-accent)/15">
            <Calendar aria-hidden="true" className="h-3.5 w-3.5 text-(--brand-accent-text)" />
          </div>
          <span className="text-sm font-semibold text-(--text-primary)">{CALENDAR_DAY}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="flex h-2 w-2 rounded-full bg-(--brand-accent)" />
          <span className="text-xs text-(--text-tertiary)">6 bookings</span>
        </div>
      </div>

      {/* Appointment slots */}
      <ul className="divide-y divide-tint/5 px-3 py-2" aria-label="Today's appointments">
        {APPOINTMENTS.map((appt) => (
          <li key={appt.time} className="flex items-center gap-3 py-2.5">
            {/* Time */}
            <span className="w-10 shrink-0 text-xs font-medium tabular-nums text-(--text-tertiary)">
              {appt.time}
            </span>

            {/* Slot */}
            {appt.status === "available" ? (
              <div className="flex flex-1 items-center gap-2 rounded-lg border border-dashed border-(--brand-accent)/25 px-3 py-1.5">
                <span className="text-xs text-(--brand-accent-text)/60">Available: tap to book</span>
              </div>
            ) : (
              <div
                className={`flex flex-1 items-center gap-2 rounded-lg px-3 py-1.5 ${
                  appt.status === "unconfirmed"
                    ? "border border-amber-500/20 bg-amber-500/8"
                    : "bg-(--brand-accent)/8"
                }`}
              >
                <div className="flex min-w-0 flex-1 flex-col">
                  <span className="truncate text-xs font-medium text-(--text-primary)">
                    {appt.client}
                  </span>
                  <span className="text-xs text-(--text-tertiary)">{appt.service}</span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <span className="flex items-center gap-1 text-xs text-(--text-tertiary)">
                    <Clock aria-hidden="true" className="h-3 w-3" />
                    {appt.duration}m
                  </span>
                  {appt.status === "unconfirmed" && (
                    <span className="rounded-full bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-(--badge-gold)">
                      Pending
                    </span>
                  )}
                </div>
              </div>
            )}
          </li>
        ))}
      </ul>

      {/* Footer */}
      <div className="border-t border-tint/8 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Users aria-hidden="true" className="h-3.5 w-3.5 text-(--brand-accent-text)" />
            <span className="text-xs text-(--text-tertiary)">5 clients today</span>
          </div>
          <div className="flex items-center gap-1">
            <Star aria-hidden="true" className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span className="text-xs font-medium text-(--text-primary)">4.9</span>
            <span className="text-xs text-(--text-tertiary)">(142 reviews)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Hero ─────────────────────────────────────────────────────────────
export function Hero() {
  const containerRef = useRef<HTMLElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const subRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const previewRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);

  const statTrial = useCountUp({ end: 14 });
  const statBooking = useCountUp({ end: 24, suffix: "/7" });
  const statTiers = useCountUp({ end: 3 });
  const STAT_ITEMS = [
    { hook: statTrial, label: "days free, no card needed" },
    { hook: statBooking, label: "online booking" },
    { hook: statTiers, label: "loyalty tiers built in" },
  ];

  // eslint-disable-next-line react-hooks/set-state-in-effect -- SSR hydration guard: setMounted(true) runs once client-side only
  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (!mounted) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (reduced) {
      [badgeRef, headingRef, subRef, ctaRef, statsRef, previewRef].forEach((r) => {
        if (r.current) gsap.set(r.current, { opacity: 1, clearProps: "transform" });
      });
      return;
    }

    // Split H1 into words for staggered reveal
    let split: ReturnType<typeof SplitText.create> | null = null;
    if (headingRef.current) {
      split = SplitText.create(headingRef.current, { type: "words" });
      // Reveal container — words animate individually
      gsap.set(headingRef.current, { opacity: 1 });
    }

    const tl = gsap.timeline({ defaults: { ease: "power4.out", duration: DURATION.smooth } });

    tl.fromTo(badgeRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0 });

    if (split?.words?.length) {
      tl.from(
        split.words,
        { y: 20, opacity: 0, stagger: STAGGER.base + 0.01, duration: 0.65, ease: "power4.out" },
        "-=0.35",
      );
    }

    tl.fromTo(subRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0 }, "-=0.3")
      .fromTo(ctaRef.current, { opacity: 0, y: 16 }, { opacity: 1, y: 0 }, "-=0.35")
      .fromTo(statsRef.current, { opacity: 0, y: 12 }, { opacity: 1, y: 0 }, "-=0.3")
      .fromTo(
        previewRef.current,
        { opacity: 0, y: 40, scale: 0.97 },
        {
          opacity: 1, y: 0, scale: 1, duration: DURATION.dramatic,
          onComplete() {
            // Stagger appointment rows once the preview card has landed
            const rows = previewRef.current?.querySelectorAll("li");
            if (rows?.length) {
              gsap.from(Array.from(rows), {
                y: 8, opacity: 0,
                stagger: STAGGER.tight + 0.01,
                duration: DURATION.base,
                ease: "power2.out",
              });
            }
          },
        },
        "-=0.5",
      );

    return () => {
      tl.kill();
      split?.revert();
    };
  }, [mounted]);

  return (
    <section
      ref={containerRef}
      className="relative overflow-hidden px-6 pb-0 pt-28 md:pt-36"
      aria-label="Hero"
    >
      {/*
       * Dark-mode WebGL ambient — one opaque AmbientGlow paints both the
       * section bg AND the sage glow in a single shader pass with
       * per-pixel IGN dither.
       */}
      <div
        className="hidden dark:block pointer-events-none absolute inset-0"
        aria-hidden="true"
      >
        <AmbientGlow
          color={BRAND.glow.glowColor}
          bg={BRAND.glow.glowBg}
          centre={[0.72, 0.52]}
          radius={[0.62, 0.48]}
          intensity={0.26}
        />
      </div>

      {/* Light mode tint */}
      <div
        className="dark:hidden pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 70% 50% at 50% 20%, var(--brand-glow-soft) 0%, transparent 70%)",
        }}
      />

      <div className="relative mx-auto max-w-6xl">
        <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
          {/* ── Left column: copy ── */}
          <div className="flex flex-col items-start pt-4 lg:pt-10">
            {/* Eyebrow badge */}
            <div
              ref={badgeRef}
              className="mb-6 flex items-center gap-2 rounded-full border border-(--brand-accent)/25 bg-(--brand-accent)/8 px-3.5 py-1.5"
              style={{ opacity: 0 }}
            >
              <CheckCircle
                aria-hidden="true"
                className="h-3.5 w-3.5 shrink-0 text-(--brand-accent-text)"
              />
              <span className="text-xs font-semibold text-(--brand-accent-text)">
                For independent service businesses
              </span>
            </div>

            {/* Heading */}
            <h1
              ref={headingRef}
              className="mb-5 font-display text-5xl font-semibold leading-[1.05] tracking-tight text-(--text-primary) md:text-6xl lg:text-7xl"
              style={{ opacity: 0 }}
            >
              Run your thing.{" "}
              <span className="hero-accent">Beautifully.</span>
            </h1>

            {/* Sub-headline */}
            <p
              ref={subRef}
              className="mb-8 max-w-lg text-lg leading-relaxed text-(--text-secondary)"
              style={{ opacity: 0 }}
            >
              Bookings, payments, and reviews that run themselves, so you can get back to the work you love.
            </p>

            {/* CTAs */}
            <div
              ref={ctaRef}
              className="mb-10 flex flex-wrap items-center gap-3"
              style={{ opacity: 0 }}
            >
              <Magnetic strength={0.3}>
                <Link
                  href="/register/"
                  className="inline-flex h-11 items-center gap-2 rounded-xl bg-(--brand-accent) px-6 text-sm font-semibold text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
                >
                  Start free trial
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              </Magnetic>
              {IS_DEMO ? (
                <Link
                  href="/dashboard/"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-tint/12 px-6 text-sm font-semibold text-(--text-primary) transition-colors hover:border-tint/25 hover:bg-tint/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
                >
                  Live Demo
                  <ArrowRight aria-hidden="true" className="h-4 w-4" />
                </Link>
              ) : (
                <Link
                  href="/features/"
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-tint/12 px-6 text-sm font-semibold text-(--text-primary) transition-colors hover:border-tint/25 hover:bg-tint/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
                >
                  See features
                </Link>
              )}
            </div>

            {/* CTA microcopy — fills vertical rhythm between buttons + social
                proof and signals zero-friction onboarding. */}
            <p className="mb-7 flex flex-wrap items-center gap-x-2 text-xs text-(--text-tertiary)">
              <span className="inline-flex items-center gap-1">
                <CheckCircle aria-hidden="true" className="h-3 w-3 text-(--brand-accent-text)" />
                Free 14-day trial
              </span>
              <span aria-hidden="true">·</span>
              <span>No credit card</span>
              <span aria-hidden="true">·</span>
              <span>Cancel anytime</span>
            </p>

          </div>

          {/* ── Right column: calendar preview ── */}
          <div
            ref={previewRef}
            className="relative flex justify-center lg:justify-end"
            style={{ opacity: 0 }}
          >
            {/* Static card — float animation removed; shadow removed. The
                section-wide opaque AmbientGlow at the page level handles all
                ambient lighting; no per-card glow needed. */}
            {mounted && (
              <div className="relative w-full max-w-[400px]">
                <CalendarPreview />
              </div>
            )}
          </div>
        </div>

        {/* ── Stats bar ── */}
        <div
          ref={statsRef}
          className="mt-16 border-t border-tint/8 pt-10"
          style={{ opacity: 0 }}
        >
          <dl className="grid grid-cols-1 gap-y-8 sm:grid-cols-3">
            {STAT_ITEMS.map((s) => (
              <div key={s.label} className="flex flex-col items-center gap-1 text-center">
                <dt className="text-sm text-(--text-tertiary)">{s.label}</dt>
                <dd
                  ref={s.hook.ref}
                  className="font-display text-3xl font-semibold tabular-nums text-(--text-primary) md:text-4xl"
                >
                  {s.hook.formattedValue}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* ── Logo ticker ── */}
        <div className="mt-12 pb-4">
          <p className="mb-5 text-center text-xs font-medium uppercase tracking-widest text-(--text-tertiary)">
            Works alongside the tools you already use
          </p>
          <LogoTicker logos={[...INTEGRATION_LOGOS]} />
        </div>
      </div>
    </section>
  );
}
