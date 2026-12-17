"use client";

/* DEMO_CONTENT — fabricated marketing metrics (no-show reduction, uptime SLA,
   response times). Replace with your own verified figures before launch. */

import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import { Activity, Calendar, Lock, Shield, TrendingUp } from "lucide-react";
import { useMotionSafe } from "@/lib/motion";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { PulseLines } from "@/components/ui/pulse-lines";
import { SITE_CONFIG } from "@/config/site";
import { PULSE_VISUAL_COLORS } from "@/lib/tokens";
import { ComplianceBadges, ScreenshotPreview } from "./bento-hero-parts";

const SPOTLIGHT = "var(--glow-bright)";

/* ------------------------------------------------------------------ */
/*  Central circle — positioned with JS between the two centre cards   */
function usePulseRingPosition(
  wrapperRef: React.RefObject<HTMLDivElement | null>,
  topCentreRef: React.RefObject<HTMLDivElement | null>,
  botCentreRef: React.RefObject<HTMLDivElement | null>,
  ringRef: React.RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    const position = () => {
      const topCard = topCentreRef.current;
      const botCard = botCentreRef.current;
      const wrapper = wrapperRef.current;
      const ring = ringRef.current;
      if (!topCard || !botCard || !wrapper || !ring) return;

      const tr = topCard.getBoundingClientRect();
      const br = botCard.getBoundingClientRect();
      const wr = wrapper.getBoundingClientRect();

      ring.style.left = `${(tr.left + tr.right) / 2 - wr.left}px`;
      ring.style.top = `${(tr.bottom + br.top) / 2 - wr.top}px`;
      ring.style.transform = "translate(-50%, -50%)";
    };

    position();
    window.addEventListener("resize", position);
    const ro = new ResizeObserver(position);
    if (wrapperRef.current) ro.observe(wrapperRef.current);
    return () => {
      window.removeEventListener("resize", position);
      ro.disconnect();
    };
  }, [wrapperRef, topCentreRef, botCentreRef, ringRef]);
}

/* ------------------------------------------------------------------ */
/*  BentoHero component                                                */
/* ------------------------------------------------------------------ */

export function BentoHero() {
  const sectionRef = useRef<HTMLElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const topCentreRef = useRef<HTMLDivElement>(null);
  const botCentreRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const motionSafe = useMotionSafe();

  usePulseRingPosition(wrapperRef, topCentreRef, botCentreRef, ringRef);

  useGSAP(
    () => {
      if (!motionSafe) return;

      const mm = gsap.matchMedia();

      mm.add("(min-width: 640px)", () => {
        const bg = bgRef.current;
        const heading = headingRef.current;
        const cards = gsap.utils.toArray<HTMLElement>(
          "[data-bento-card]",
          sectionRef.current ?? undefined,
        );
        const ring = ringRef.current;

        if (!heading || cards.length === 0) return;

        // Set initial invisible states before pin starts
        gsap.set(bg, { opacity: 0 });
        gsap.set(heading, { opacity: 0, y: 20 });
        gsap.set(cards, { opacity: 0 });
        if (ring) gsap.set(ring, { opacity: 0 });

        const tl = gsap.timeline({ paused: true });

        // Sequence: bg → heading → cards stagger in → ring
        tl
          .to(bg, { opacity: 1, duration: 0.4, ease: "power2.out" })
          .to(heading, { opacity: 1, y: 0, duration: 0.5, ease: "power2.out" }, "-=0.2")
          .to(cards, { opacity: 1, duration: 0.4, stagger: { amount: 0.6 }, ease: "power2.out" }, "-=0.2")
          .to(ring, { opacity: 1, duration: 0.3, ease: "power2.out" }, "-=0.2");

        // Pin the section, play animation once, then unpin
        const st = ScrollTrigger.create({
          trigger: sectionRef.current,
          start: "top top",
          end: "+=100%",
          pin: true,
          pinSpacing: true,
          anticipatePin: 1,
          onEnter: () => tl.play(),
        });

        return () => st.kill();
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [motionSafe] },
  );

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="relative flex flex-col justify-center min-h-screen"
      style={{ paddingTop: 'clamp(4rem, 8vh, 6rem)', paddingBottom: 'clamp(2rem, 4vh, 4rem)' }}
      aria-labelledby="features-heading"
    >
      {/* Animated background — GSAP fades this in first */}
      <div
        ref={bgRef}
        className="absolute inset-0 overflow-hidden pointer-events-none"
        aria-hidden="true"
      >
        <PulseLines colors={PULSE_VISUAL_COLORS.linesGradient} />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header — GSAP fades + slides in second */}
        <div
          ref={headingRef}
          className="mx-auto max-w-2xl text-center"
          style={{ marginBottom: 'clamp(1.5rem, 3vh, 4rem)' }}
        >
          <h2
            id="features-heading"
            className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
            style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
          >
            Everything your care team needs
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            A complete clinical operations platform, from first appointment to
            longitudinal care management.
          </p>
        </div>

        {/* ── Desktop bento (hidden on mobile) ── */}
        <div
          ref={wrapperRef}
          className="relative isolate mx-auto hidden sm:grid"
          style={{
            '--mask-r': 'clamp(66px, 9.5vh, 85px)',
            gridTemplateColumns: "1fr 1.4fr 1fr",
            gridTemplateRows: "repeat(4, clamp(100px, 15vh, 160px))",
            gap: "clamp(8px, 1vh, 14px)",
            maxWidth: "1100px",
            padding: "10px",
          } as React.CSSProperties}
        >
          {/* Top-left — Patient Timeline */}
          <div
            data-bento-card
            style={{ gridColumn: "1", gridRow: "1 / 3" }}
            className="relative z-[2]"
          >
            <SpotlightCard className="glass-card rounded-xl h-full" spotlightColor={SPOTLIGHT} radius={220}>
              <div className="relative p-4 h-full flex flex-col">
                <div className="flex items-center gap-2 mb-2 shrink-0">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent)]">
                    <Activity className="h-3.5 w-3.5" style={{ color: "var(--p-accent-400)" }} aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold text-card-foreground">Patient Timeline</h3>
                </div>
                <p className="text-xs text-muted-foreground mb-1">Full longitudinal history in one view.</p>
                <ScreenshotPreview src="/patient-timeline.png" alt="Patient timeline dashboard showing visits, labs, and medications" />
              </div>
            </SpotlightCard>
          </div>

          {/* Top-centre — PulseCare gradient card (inner div holds topCentreRef for ring positioning) */}
          <div
            data-bento-card
            style={{
              gridColumn: "2",
              gridRow: "1 / 3",
              maskImage: "radial-gradient(circle var(--mask-r) at 50% calc(100% + 4px), transparent calc(var(--mask-r) - 2px), black var(--mask-r))",
              WebkitMaskImage: "radial-gradient(circle var(--mask-r) at 50% calc(100% + 4px), transparent calc(var(--mask-r) - 2px), black var(--mask-r))",
            }}
            className="relative z-[2] rounded-xl overflow-hidden"
          >
            <div
              ref={topCentreRef}
              className="h-full w-full"
              style={{
                backgroundImage: "linear-gradient(160deg, var(--p-ink-800), var(--p-accent-700), var(--p-accent-600))",
                borderWidth: "1px",
                borderStyle: "solid",
                borderColor: "var(--p-accent-700)",
              }}
            >
              <div className="relative h-full flex flex-col items-center text-center" style={{ padding: 'clamp(1rem, 2vh, 1.5rem)' }}>
                <h3 className="font-display text-lg font-bold tracking-tight" style={{ color: "var(--p-accent-400)" }}>
                  {SITE_CONFIG.name}
                </h3>
                <p className="mt-0.5 text-[11px]" style={{ color: "var(--p-accent-400)", opacity: 0.7 }}>
                  Clinical operations platform
                </p>
                <div className="mt-3 flex flex-col gap-2 w-full text-left">
                  {[
                    "Unified patient records",
                    "Real-time care coordination",
                    "Automated billing & coding",
                    "Multi-site practice support",
                  ].map((feat) => (
                    <div key={feat} className="flex items-center gap-2">
                      <span
                        className="h-1 w-1 shrink-0 rounded-full"
                        style={{ backgroundColor: "var(--p-accent-400)", opacity: 0.8 }}
                        aria-hidden="true"
                      />
                      <span className="text-xs" style={{ color: "var(--p-accent-400)", opacity: 0.75 }}>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Top-right — Clinic Overview (screenshot) */}
          <div
            data-bento-card
            style={{ gridColumn: "3", gridRow: "1 / 3" }}
            className="relative z-[2]"
          >
            <SpotlightCard className="glass-card rounded-xl h-full" spotlightColor={SPOTLIGHT} radius={220}>
              <div className="relative p-4 h-full flex flex-col">
                <div className="flex items-center gap-2 mb-2 shrink-0">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent)]">
                    <Activity className="h-3.5 w-3.5" style={{ color: "var(--p-accent-400)" }} aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold text-card-foreground">Clinic Overview</h3>
                </div>
                <p className="text-xs text-muted-foreground mb-1">KPIs, schedule, and alerts at a glance.</p>
                <ScreenshotPreview src="/clinic-overview.png" alt="Clinic dashboard overview with KPIs, patient volume chart, schedule, and alerts" />
              </div>
            </SpotlightCard>
          </div>

          {/* Bottom-left — Smart Scheduling */}
          <div
            data-bento-card
            style={{ gridColumn: "1", gridRow: "3 / 5" }}
            className="relative z-[2]"
          >
            <SpotlightCard className="glass-card rounded-xl h-full" spotlightColor={SPOTLIGHT} radius={220}>
              <div className="relative p-4 h-full flex flex-col">
                <div className="flex items-center gap-2 mb-2 shrink-0">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent)]">
                    <Calendar className="h-3.5 w-3.5" style={{ color: "var(--p-accent-400)" }} aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold text-card-foreground">Smart Scheduling</h3>
                </div>
                <p className="text-xs text-muted-foreground mb-1">AI conflict detection and auto-reminders.</p>
                <ScreenshotPreview src="/calendar.png" alt="Weekly scheduling calendar with colour-coded appointments" />
              </div>
            </SpotlightCard>
          </div>

          {/* Bottom-centre — Health Analytics (inner div holds botCentreRef for ring positioning) */}
          {/* Bottom-centre — Patient privacy (text card, accommodates heart mask) */}
          <div
            data-bento-card
            style={{
              gridColumn: "2",
              gridRow: "3 / 5",
              boxShadow: "0 1px 2px 0 var(--scrim-black-05), 0 4px 16px -2px var(--scrim-black-10), 0 12px 40px -8px var(--scrim-black-08)",
            }}
            className="relative z-[2] rounded-xl"
          >
            <div
              ref={botCentreRef}
              className="h-full w-full rounded-xl overflow-hidden"
              style={{
                backgroundColor: "var(--card)",
                maskImage: "radial-gradient(circle var(--mask-r) at 50% -4px, transparent calc(var(--mask-r) - 2px), black var(--mask-r))",
                WebkitMaskImage: "radial-gradient(circle var(--mask-r) at 50% -4px, transparent calc(var(--mask-r) - 2px), black var(--mask-r))",
              }}
            >
              <div className="glass-card h-full w-full">
                <div className="relative h-full flex flex-col items-center justify-center text-center" style={{ paddingTop: 'clamp(5rem, 10vh, 7rem)', paddingLeft: '1.5rem', paddingRight: '1.5rem', paddingBottom: 'clamp(0.5rem, 1vh, 1rem)' }}>
                  <div className="mb-1 flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--accent)]">
                    <Lock className="h-4 w-4" style={{ color: "var(--p-accent-400)" }} aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold text-card-foreground">Patient privacy</h3>
                  <p className="mt-0.5 text-[11px] text-muted-foreground">Audit logs, granular access, click-to-reveal PHI.</p>
                  <ComplianceBadges />
                  {SITE_CONFIG.compliance.hipaaEnabled && (
                    <p className="mt-1 text-[10px] text-muted-foreground">
                      <span className="font-semibold text-foreground">BAA included</span> on all plans
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Bottom-right — Health Analytics (screenshot card) */}
          <div
            data-bento-card
            style={{ gridColumn: "3", gridRow: "3 / 5" }}
            className="relative z-[2]"
          >
            <SpotlightCard className="glass-card rounded-xl h-full" spotlightColor={SPOTLIGHT} radius={220}>
              <div className="relative p-4 h-full flex flex-col">
                <div className="flex items-center gap-2 mb-2 shrink-0">
                  <div className="flex h-7 w-7 items-center justify-center rounded-md bg-[var(--accent)]">
                    <TrendingUp className="h-3.5 w-3.5" style={{ color: "var(--p-accent-400)" }} aria-hidden="true" />
                  </div>
                  <h3 className="text-sm font-semibold text-card-foreground">Health Analytics</h3>
                </div>
                <p className="text-xs text-muted-foreground mb-1">Vitals and outcomes trending across 12 months.</p>
                <ScreenshotPreview src="/health-metrics.png" alt="Health metrics dashboard showing vitals trend chart and lab results" />
              </div>
            </SpotlightCard>
          </div>

          {/* ── Central circle with heart video ── */}
          <div
            ref={ringRef}
            className="absolute z-[-5] flex items-center justify-center"
            style={{
              width: "clamp(120px, 17vh, 160px)",
              height: "clamp(120px, 17vh, 160px)",
              clipPath: "circle(50%)",
            }}
          >
            <video
              autoPlay={motionSafe}
              loop
              muted
              playsInline
              poster="/health-metrics.png"
              className="absolute inset-0 h-full w-full object-cover hidden dark:block"
              style={{ transform: "scale(1.2)", filter: "hue-rotate(342deg) saturate(100%) brightness(110%)", opacity: 0.86 }}
              aria-label="Animated heartbeat pulse"
            >
              <source src="/heartbeat_pulse_dark.webm" type="video/webm" />
              <source src="/heartbeat_pulse_dark.mp4" type="video/mp4" />
            </video>
            <video
              autoPlay={motionSafe}
              loop
              muted
              playsInline
              poster="/health-metrics.png"
              className="absolute inset-0 h-full w-full object-cover dark:hidden"
              style={{ transform: "scale(1.2)", filter: "hue-rotate(342deg) saturate(100%) brightness(110%)", opacity: 0.86 }}
            >
              <source src="/heartbeat_pulse_light.webm" type="video/webm" />
              <source src="/heartbeat_pulse_light.mp4" type="video/mp4" />
            </video>
          </div>
        </div>

        {/* ── Mobile layout (stacked) ── */}
        <div className="sm:hidden flex flex-col gap-3">
          <div className="glass-card rounded-xl overflow-hidden p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]">
                <Activity className="h-5 w-5" style={{ color: "var(--p-accent-400)" }} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-card-foreground">Patient Timeline</h3>
                <p className="text-xs text-muted-foreground">Full longitudinal history in one view.</p>
              </div>
            </div>
          </div>

          <div className="flex justify-center py-4">
            <div
              className="relative flex h-40 w-40 items-center justify-center overflow-hidden rounded-full"
              style={{ backgroundColor: "var(--background)", borderWidth: "0.5px", borderStyle: "solid", borderColor: "var(--border)" }}
            >
              <video autoPlay={motionSafe} loop muted playsInline poster="/health-metrics.png" className="absolute inset-0 h-full w-full object-cover hidden dark:block" style={{ transform: "scale(0.99)" }}>
                <source src="/heartbeat_pulse_dark.webm" type="video/webm" />
                <source src="/heartbeat_pulse_dark.mp4" type="video/mp4" />
              </video>
              <video autoPlay={motionSafe} loop muted playsInline poster="/health-metrics.png" className="absolute inset-0 h-full w-full object-cover dark:hidden" style={{ transform: "scale(0.99)" }}>
                <source src="/heartbeat_pulse_light.webm" type="video/webm" />
                <source src="/heartbeat_pulse_light.mp4" type="video/mp4" />
              </video>
            </div>
          </div>

          {[
            { icon: Calendar, title: "Smart Scheduling", desc: "AI calendar with conflict detection and automatic reminders." },
            { icon: TrendingUp, title: "Health Analytics", desc: "Vitals and outcomes trending across 12 months." },
            { icon: Shield, title: "99.9% Uptime SLA", desc: "Sub-150ms response time, zero-downtime deploys." },
            { icon: Lock, title: "Patient privacy", desc: "Audit logs, granular access and click-to-reveal patient details." },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="glass-card rounded-xl overflow-hidden p-5">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]">
                  <Icon className="h-5 w-5" style={{ color: "var(--p-accent-400)" }} />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-card-foreground">{title}</h3>
                  <p className="text-xs text-muted-foreground">{desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
