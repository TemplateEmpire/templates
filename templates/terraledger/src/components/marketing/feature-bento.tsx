"use client";

import { useEffect, useRef } from "react";
import dynamic from "next/dynamic";
import { useGSAP } from "@gsap/react";
import { BarChart3, Calculator, Globe2, FileText, Shield, Plug } from "lucide-react";
import { useMotionSafe } from "@/lib/motion";
import { useIsMobile } from "@/lib/use-is-mobile";
import { gsap } from "@/lib/gsap";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { NumberTicker } from "@/components/ui/number-ticker";
import {
  MiniScopeChart,
  ComplianceBadges,
  MiniIntegrations,
  MiniStepIndicator,
  MiniReportPreview,
} from "@/components/marketing/feature-bento-cards";
const AmbientGlow = dynamic(
  () => import("@/components/ui/ambient-glow").then((m) => ({ default: m.AmbientGlow })),
  { ssr: false },
);
const ThreeGlobe = dynamic(() => import("@/components/globe/three-globe"), { ssr: false });

// Rebrand-aware: tracks --primary. On hue rebrand, this spotlight recolours
// automatically without editing the component.
const SPOTLIGHT = "color-mix(in srgb, var(--primary) 12%, transparent)";

/* ── Central circle position hook ────────────────────────────────── */

function usePulseRingPosition(
  wrapperRef: React.RefObject<HTMLDivElement | null>,
  topCentreRef: React.RefObject<HTMLDivElement | null>,
  ringRef: React.RefObject<HTMLDivElement | null>,
) {
  useEffect(() => {
    const position = () => {
      const topCard = topCentreRef.current;
      const wrapper = wrapperRef.current;
      const ring = ringRef.current;
      if (!topCard || !wrapper || !ring) return;

      const tr = topCard.getBoundingClientRect();
      const wr = wrapper.getBoundingClientRect();

      ring.style.left = `${(tr.left + tr.right) / 2 - wr.left}px`;
    };

    position();
    window.addEventListener("resize", position);
    const ro = new ResizeObserver(position);
    if (wrapperRef.current) ro.observe(wrapperRef.current);
    return () => {
      window.removeEventListener("resize", position);
      ro.disconnect();
    };
  }, [wrapperRef, topCentreRef, ringRef]);
}

/* ── BentoFeatures component ─────────────────────────────────────── */

export function FeatureBento() {
  const sectionRef = useRef<HTMLElement>(null);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const topCentreRef = useRef<HTMLDivElement>(null);
  const botCentreRef = useRef<HTMLDivElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const headingRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const motionSafe = useMotionSafe();
  const isMobile = useIsMobile();

  usePulseRingPosition(wrapperRef, topCentreRef, ringRef);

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

        // bg may be null when the ambient background is gated off on mobile — guard before write
        if (bg) gsap.set(bg, { opacity: 0 });
        gsap.set(heading, { opacity: 0, y: 20 });
        gsap.set(cards, { opacity: 0, y: 30 });
        if (ring) gsap.set(ring, { opacity: 0 });

        // Fire-and-forget animation triggered when section enters viewport
        const tl = gsap.timeline({
          paused: true,
          defaults: { ease: "power2.out" },
        });

        tl.to(heading, { opacity: 1, y: 0, duration: 0.5 }, 0)
          .to(cards, { opacity: 1, y: 0, duration: 0.5, stagger: { amount: 0.4 } }, 0.2);
        if (bg) tl.to(bg, { opacity: 1, duration: 0.6 }, 0);
        if (ring) tl.to(ring, { opacity: 1, duration: 0.6 }, 0.3);

        // Trigger once when 20% visible. mm.revert() auto-kills ScrollTriggers created here.
        gsap.timeline({
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top 80%",
            once: true,
            onEnter: () => tl.play(),
          },
        });
      });

      return () => mm.revert();
    },
    { scope: sectionRef, dependencies: [motionSafe] },
  );

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="relative flex flex-col justify-center sm:min-h-screen"
      style={{ paddingTop: 'clamp(3rem, 6vh, 4rem)', paddingBottom: 'clamp(3rem, 6vh, 4rem)' }}
      aria-labelledby="features-heading"
    >
      {/* Ambient background — skipped on mobile to protect LCP/TBT */}
      {!isMobile && (
        <div ref={bgRef} className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
          <div className="absolute inset-0 hidden dark:block">
            <AmbientGlow
              color={[0.08, 0.54, 0.50]}
              centre={[0.5, 0.5]}
              radius={0.7}
              intensity={0.12}
            />
          </div>
          <div className="absolute inset-0 dark:hidden">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[600px] w-[600px] rounded-full bg-primary/[0.04] blur-[100px]" />
          </div>
        </div>
      )}

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section header */}
        <div ref={headingRef} className="mx-auto max-w-2xl text-center" style={{ marginBottom: 'clamp(2rem, 4vh, 4rem)' }}>
          <h2
            id="features-heading"
            className="font-display text-3xl font-bold tracking-tight text-foreground sm:text-4xl"
          >
            Everything you need for ESG compliance
          </h2>
          <p className="mt-4 text-lg text-muted-foreground">
            One platform for emissions tracking, reporting, and supply chain transparency.
          </p>
        </div>

        {/* ── Desktop bento grid — skipped on mobile (WebGL + ThreeGlobe too heavy) ── */}
        {!isMobile && (
        <div
          ref={wrapperRef}
          className="relative isolate mx-auto hidden sm:grid"
          style={{
            gridTemplateColumns: "1fr 1.5fr 1fr",
            gridTemplateRows: "repeat(4, 200px)",
            gap: "16px",
            maxWidth: "1280px",
            padding: "10px",
          }}
        >
          {/* Top-left — Emissions Dashboard */}
          <div data-bento-card style={{ gridColumn: "1", gridRow: "1 / 3" }} className="relative z-[2]">
            <SpotlightCard className="glass-card rounded-xl h-full" spotlightColor={SPOTLIGHT} radius={220}>
              <div className="relative p-6 h-full flex flex-col">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)]">
                  <BarChart3 className="h-5 w-5" style={{ color: "var(--p-accent-400)" }} aria-hidden="true" />
                </div>
                <h3 className="text-sm font-semibold text-card-foreground">Real-time emissions overview</h3>
                <p className="mt-1 text-xs text-muted-foreground">Monitor all three scopes with live data from every connected source.</p>
                <MiniScopeChart />
              </div>
            </SpotlightCard>
          </div>

          {/* Top-centre — hero card with circle cutout at bottom */}
          <div
            data-bento-card
            style={{
              gridColumn: "2",
              gridRow: "1 / 3",
              maskImage: "radial-gradient(circle 152px at 50% calc(100% + 10px), transparent 150px, black 152px)",
              WebkitMaskImage: "radial-gradient(circle 152px at 50% calc(100% + 10px), transparent 150px, black 152px)",
            }}
            className="masked-card-border relative z-[2] rounded-xl overflow-hidden"
          >
            <div
              ref={topCentreRef}
              className="bento-hero-card h-full w-full rounded-xl"
              style={{
                background: "linear-gradient(160deg, var(--p-ink-800), var(--p-accent-700), var(--p-accent-600))",
              }}
            >
              <div className="relative p-6 h-full flex flex-col items-center text-center">
                <h3 className="bento-hero-text font-display text-xl font-bold tracking-tight" style={{ color: "var(--p-accent-400)" }}>
                  Scope Calculator Wizard
                </h3>
                <p className="bento-hero-text mt-1 text-xs" style={{ color: "var(--p-accent-400)", opacity: 0.7 }}>
                  GHG Protocol-aligned emission factors for any sector.
                </p>
                <MiniStepIndicator />
                <div className="mt-5 flex flex-col gap-3 w-full items-center">
                  {[
                    "Scope 1: fuel, fleet, refrigerants",
                    "Scope 2: electricity, heat, steam",
                    "Scope 3: supply chain, travel, waste",
                    "Auto-assigns DEFRA / EPA factors",
                  ].map((feat) => (
                    <div key={feat} className="flex items-center gap-2">
                      <span className="h-1 w-1 shrink-0 rounded-full bento-hero-dot" style={{ background: "var(--p-accent-400)", opacity: 0.8 }} aria-hidden="true" />
                      <span className="bento-hero-text text-xs" style={{ color: "var(--p-accent-400)", opacity: 0.75 }}>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Top-right — Supply Chain Mapping */}
          <div data-bento-card style={{ gridColumn: "3", gridRow: "1 / 3" }} className="relative z-[2]">
            <SpotlightCard className="glass-card rounded-xl h-full" spotlightColor={SPOTLIGHT} radius={220}>
              <div className="relative p-6 h-full flex flex-col">
                <div className="flex items-start justify-between">
                  <div>
                    <span className="font-mono text-3xl font-bold" style={{ color: "var(--p-accent-400)" }}>
                      <NumberTicker value={190} suffix="+" />
                    </span>
                    <p className="mt-0.5 text-xs text-muted-foreground">Countries covered</p>
                  </div>
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--accent)]">
                    <Globe2 className="h-4 w-4" style={{ color: "var(--p-accent-400)" }} aria-hidden="true" />
                  </div>
                </div>
                <div className="mt-4 border-t border-border pt-4">
                  <p className="text-xs font-medium text-muted-foreground">Tier-1 and Tier-2 vendor emissions with automated data requests.</p>
                </div>
                <p className="mt-auto pt-3 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">14</span> data source integrations
                </p>
              </div>
            </SpotlightCard>
          </div>

          {/* Bottom-left — CSRD Report Generation */}
          <div data-bento-card style={{ gridColumn: "1", gridRow: "3 / 5" }} className="relative z-[2]">
            <SpotlightCard className="glass-card rounded-xl h-full" spotlightColor={SPOTLIGHT} radius={220}>
              <div className="relative p-6 h-full flex flex-col">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)]">
                  <FileText className="h-5 w-5" style={{ color: "var(--p-accent-400)" }} aria-hidden="true" />
                </div>
                <h3 className="text-sm font-semibold text-card-foreground">CSRD Report Generation</h3>
                <p className="mt-1 text-xs text-muted-foreground">One-click board-ready PDF reports with full audit trails.</p>
                <MiniReportPreview />
              </div>
            </SpotlightCard>
          </div>

          {/* Bottom-centre — Integrations (with circle cutout at top for globe) */}
          <div
            data-bento-card
            style={{
              gridColumn: "2",
              gridRow: "3 / 5",
              maskImage: "radial-gradient(circle 152px at 50% -10px, transparent 150px, black 152px)",
              WebkitMaskImage: "radial-gradient(circle 152px at 50% -10px, transparent 150px, black 152px)",
            }}
            className="masked-card-border relative z-[2] rounded-xl overflow-hidden"
          >
            <div
              ref={botCentreRef}
              className="h-full w-full rounded-xl overflow-hidden"
              style={{ background: "var(--card)" }}
            >
              <div className="glass-card h-full w-full">
                <div className="relative p-6 h-full flex flex-col items-center justify-end text-center">
                  <MiniIntegrations />
                  <div className="mt-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)]">
                    <Plug className="h-5 w-5" style={{ color: "var(--p-accent-400)" }} aria-hidden="true" />
                  </div>
                  <h3 className="mt-2 text-sm font-semibold text-card-foreground">14 Data Integrations</h3>
                  <p className="mt-1 text-xs text-muted-foreground">SAP, Salesforce, Oracle, utility APIs and more.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom-right — Compliance Frameworks */}
          <div data-bento-card style={{ gridColumn: "3", gridRow: "3 / 5" }} className="relative z-[2]">
            <SpotlightCard className="glass-card rounded-xl h-full" spotlightColor={SPOTLIGHT} radius={220}>
              <div className="relative p-6 h-full flex flex-col">
                <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--accent)]">
                  <Shield className="h-5 w-5" style={{ color: "var(--p-accent-400)" }} aria-hidden="true" />
                </div>
                <h3 className="text-sm font-semibold text-card-foreground">Compliance Frameworks</h3>
                <p className="mt-1 text-xs text-muted-foreground">Enter once, report everywhere. Full regulatory coverage.</p>
                <ComplianceBadges />
                <p className="mt-auto pt-4 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">Audit-ready</span> for third-party assurance
                </p>
              </div>
            </SpotlightCard>
          </div>

          {/* ── Central circle with 3D Globe ── */}
          <div
            ref={ringRef}
            className="absolute z-[-5] flex items-center justify-center -translate-x-1/2 -translate-y-1/2"
            style={{
              width: "280px",
              height: "280px",
              top: "50%",
              left: "50%",
              clipPath: "circle(50%)",
              background: "radial-gradient(circle, var(--p-accent-700) 0%, var(--p-ink-950, var(--background)) 100%)",
            }}
          >
            <div className="h-[400px] w-[400px]">
              <ThreeGlobe />
            </div>
          </div>
        </div>
        )}

        {/* ── Mobile layout (stacked) ── */}
        <div className="sm:hidden flex flex-col gap-3">
          <div className="glass-card rounded-xl overflow-hidden p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--accent)]">
                <BarChart3 className="h-5 w-5" style={{ color: "var(--p-accent-400)" }} />
              </div>
              <div>
                <h3 className="text-sm font-semibold text-card-foreground">Emissions Dashboard</h3>
                <p className="text-xs text-muted-foreground">Real-time Scope 1/2/3 monitoring.</p>
              </div>
            </div>
          </div>

          {[
            { icon: Calculator, title: "Scope Calculator", desc: "GHG Protocol-aligned emission factors for any sector." },
            { icon: Globe2, title: "Supply Chain Mapping", desc: "190+ countries, 40+ data sources, Tier-1/2 vendors." },
            { icon: FileText, title: "CSRD Reports", desc: "One-click board-ready PDF reports with audit trails." },
            { icon: Shield, title: "6 Frameworks", desc: "CSRD, GHG Protocol, TCFD, CDP, SEC Climate and ISSB. Enter once, report everywhere." },
            { icon: Plug, title: "40+ Integrations", desc: "SAP, Salesforce, Oracle, utility APIs and more." },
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
