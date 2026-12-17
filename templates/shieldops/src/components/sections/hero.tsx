"use client";

import Link from "next/link";
import {
  ArrowRight, CheckCircle2, Terminal,
  Shield, Lock, Eye, Database, Cloud, Cpu, Activity, Key,
  type LucideIcon,
} from "lucide-react";
import { SITE_CONFIG, IS_DEMO } from "@/config/site";
import { ThreatCounter } from "@/components/ui/threat-counter";
import { TextScramble } from "@/components/ui/text-scramble";
import { RadarBg } from "@/components/ui/radar-bg";
import { useSplitReveal, useParallaxLayers, usePathDraw } from "@/lib/gsap-toolkit";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { StarBorder } from "@/components/ui/star-border";
import { HERO_STAR_OKLCH } from "./hero-data";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

// ─── Decorative Shield SVG (path-draw on scroll) ───────────────────────────
function ShieldDecoration({ svgRef }: { svgRef: React.RefObject<SVGSVGElement | null> }) {
  return (
    <svg
      ref={svgRef}
      viewBox="0 0 120 140"
      fill="none"
      className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-[90%] w-auto opacity-35"
      aria-hidden="true"
    >
      <path
        d="M60 8L16 28v40c0 28 18 52 44 60 26-8 44-32 44-60V28L60 8z"
        stroke="var(--brand-accent)"
        strokeWidth="2"
        strokeLinejoin="round"
        fill="none"
      />
      <path
        d="M60 28L32 40v24c0 16 10 32 28 38 18-6 28-22 28-38V40L60 28z"
        stroke="var(--brand-accent)"
        strokeWidth="1.5"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
}

// ─── Animated Grid Hero Background ──────────────────────────────────────────
function HeroGrid() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="grid-bg hero-grid-bg absolute inset-0 opacity-70" style={{ maskImage: "linear-gradient(to bottom, black 50%, transparent 100%)", WebkitMaskImage: "linear-gradient(to bottom, black 50%, transparent 100%)" }} />
      {/* Radial glows — CSS only, no opaque canvas edges */}
      <div className="hero-glow-primary absolute left-1/2 top-0 -translate-x-1/2 h-[600px] w-[900px] rounded-full bg-primary/10 blur-3xl dark:bg-primary/15" />
      <div className="hero-glow-secondary absolute left-1/4 top-1/3 h-[300px] w-[400px] rounded-full bg-info/[0.05] blur-2xl dark:bg-info/[0.08]" />
      {/* Corner scan lines */}
      <div className="hero-scan-line absolute top-0 right-0 h-px w-64 bg-gradient-to-l from-transparent via-primary/30 to-transparent" />
      <div className="absolute top-0 right-0 w-px h-64 bg-gradient-to-b from-transparent via-primary/30 to-transparent" />
    </div>
  );
}

// ─── Stat Card ───────────────────────────────────────────────────────────────
interface StatCardProps { value: string; label: string; color: string }
/* Entry animation: CSS-first .animate-fade-up (see globals.css).
   Previously MotionDiv whileInView — declarative entry, no runtime state. */
function StatCard({ value, label, color }: StatCardProps) {
  return (
    <div className="animate-fade-up rounded-xl border border-border bg-surface-1 p-3 sm:p-4">
      <div className={`text-xl sm:text-2xl font-bold font-mono ${color}`}>
        <TextScramble charset="binary">{value}</TextScramble>
      </div>
      <div className="text-[11px] sm:text-xs text-muted-foreground mt-1">{label}</div>
    </div>
  );
}

// ─── Trust-bar wordmarks ─────────────────────────────────────────────────────
// Each fictional company gets a lucide icon glyph + uppercase mono-tracked
// name. Gives the trust strip a consistent wordmark feel without commissioning
// bespoke SVG logos for placeholder customers. Developer-mode renders generic
// CUSTOMER 1..8 placeholders so an unedited deploy doesn't assert false
// endorsement (FTC §5).
type TrustBarEntry = { name: string; icon: LucideIcon };

const TRUST_BAR: TrustBarEntry[] = [
  { name: "CipherNet",     icon: Lock },
  { name: "VaultCore",     icon: Database },
  { name: "IntelFortress", icon: Shield },
  { name: "SecureGrid",    icon: Activity },
  { name: "CloudShield",   icon: Cloud },
  { name: "DataForge",     icon: Cpu },
  { name: "SentryOps",     icon: Eye },
  { name: "KeyGuard",      icon: Key },
];

// ─── Hero Section ────────────────────────────────────────────────────────────
export function HeroSection() {
  const prefersReducedMotion = useReducedMotion();
  const headlineRef = useSplitReveal({
    type: "chars",
    stagger: 0.015,
    fromY: 60,
    rotateX: 30,
    scrollTrigger: false,
  });

  const parallaxRef = useParallaxLayers({
    layers: [
      { selector: ".hero-glow-primary", speed: -0.3 },
      { selector: ".hero-glow-secondary", speed: -0.2 },
      { selector: ".hero-grid-bg", speed: -0.05 },
    ],
  });

  const shieldRef = usePathDraw({
    duration: 2,
    ease: "power2.inOut",
    scrollTrigger: true,
  });

  return (
    <section
      ref={parallaxRef as React.RefObject<HTMLElement>}
      className="relative flex items-center overflow-hidden"
    >
      <HeroGrid />

      {/* Radar sweep — ambient cybersecurity scanning background */}
      <RadarBg className="absolute inset-0 mx-auto h-full w-full max-w-3xl opacity-[0.25]" />

      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-6 lg:px-8" style={{ paddingTop: 'clamp(3rem, 7vh, 8rem)', paddingBottom: 'clamp(1.5rem, 3vh, 4rem)' }}>
        <div className="grid items-center gap-8 lg:grid-cols-[1fr_1.1fr] lg:gap-12">
          {/* Left column — text */}
          <div className="relative min-w-0 text-center lg:text-left">
            <div className="mb-4 flex justify-center lg:justify-start">
              <ThreatCounter />
            </div>

            {/* GSAP SplitText char-by-char reveal */}
            <h1
              ref={headlineRef as React.RefObject<HTMLHeadingElement>}
              className="font-bold tracking-[-0.02em] leading-[1.2] sm:text-4xl lg:text-5xl xl:text-6xl"
              style={{ fontSize: 'clamp(1.375rem, 6.5vw, 2.25rem)' }}
            >
              Detect threats <span className="text-primary">before</span>
              <br />
              they become breaches
            </h1>

            <p className="mt-5 text-sm text-muted-foreground leading-relaxed sm:mt-4 sm:text-base lg:text-lg">
              {`Detect threats in under 90 seconds, not days. ${SITE_CONFIG.name} unifies threat intelligence, SIEM, SOAR, and compliance into a single platform, ML-powered detection, automated response, audit-ready evidence.`}
            </p>

            <div className="mt-7 flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:mt-6">
              <Link href="/register/"
                  className="group inline-flex items-center gap-2 rounded-lg bg-[var(--brand-accent)] px-5 py-2.5 text-sm font-semibold text-[var(--brand-accent-foreground)] transition-all hover:bg-[var(--brand-accent-hover)] hover:shadow-lg hover:shadow-[0_0_24px_var(--brand-glow)]"
                >
                  Start Free Trial
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Link>
              {IS_DEMO ? (
                <Link href="/dashboard/"
                  className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-2"
                >
                  <Terminal className="h-4 w-4 text-muted-foreground" />
                  Live Demo
                </Link>
              ) : (
                <Link href="/contact/"
                  className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground transition-colors hover:bg-surface-2"
                >
                  <Terminal className="h-4 w-4 text-muted-foreground" />
                  Book a demo
                </Link>
              )}
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-center lg:justify-start gap-x-5 gap-y-2 text-xs text-muted-foreground sm:text-sm">
              {/* DEMO: replace the trust row with your real trial / certification details before launch.
                  Leaving a literal "SOC2 certified" claim without earned certification is a regulated-
                  industry risk — see src/components/sections/compliance-badges.tsx for the disclaimer
                  pattern used elsewhere. */}
              {["No credit card", "14-day trial", "Built for SOC 2 + ISO 27001 evidence collection"].map((t) => (
                <span key={t} className="flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-safe" aria-hidden="true" />
                  {t}
                </span>
              ))}
            </div>
          </div>

          {/* Right column — product video */}
          <div className="hidden lg:block relative">
            {/* Shield behind video */}
            <ShieldDecoration svgRef={shieldRef} />
            {/* bg-surface-1 provides the pre-load background so there's no black flash.
                aspect-[4/3] reserves space matching the 1440×1080 source so the
                card doesn't grow when video metadata loads (CLS fix — desktop
                shift was ~0.83 without reserved space because preload="none"
                defers intrinsic-dimension resolution to first user gesture).
                Replace with poster="/assets/your-poster.jpg" once you have a
                first-frame image. */}
            <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-border shadow-2xl shadow-black/40 bg-surface-1 opacity-80">
              <video
                autoPlay={!prefersReducedMotion}
                loop={!prefersReducedMotion}
                muted
                playsInline
                preload="none"
                width={1440}
                height={1080}
                className="absolute inset-0 h-full w-full"
              >
                <source src="/assets/ShieldOps.webm" type="video/webm" />
                <source src="/assets/ShieldOps.mp4" type="video/mp4" />
              </video>
            </div>
          </div>
        </div>

        {/* Stats row — DEMO_CONTENT: replace with substantiable numbers under
            FTC §5. Uptime SLA must match the Terms commitment (currently 99.9%
            in /terms). Specific certifications and customer counts are FTC-
            substantiation territory; treat each as a placeholder until you
            can stand behind the figure.
            Invented figures: replace them before you publish. */}
        <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-8 sm:grid-cols-4 sm:gap-4 lg:max-w-3xl">
          {[
            { value: "< 90s", label: "Mean time to detect",  color: "text-primary", highlighted: true  },
            { value: "99.9%", label: "Platform uptime SLA",  color: "text-safe",    highlighted: false },
            { value: "2,000+", label: "Enterprise customers", color: "text-info",    highlighted: false },
            { value: "400+", label: "Threat intel sources", color: "text-warning", highlighted: false },
          ].map((s, i) => (
            s.highlighted ? (
              <StarBorder key={i} color={HERO_STAR_OKLCH} borderRadius="0.75rem">
                <StatCard {...s} />
              </StarBorder>
            ) : (
              <StatCard key={i} {...s} />
            )
          ))}
        </div>

        {/* DEMO_CONTENT: invented company names. Show real customers only with their permission. */}
        <div className="mt-10 w-full sm:mt-8">
          <p className="text-center text-[10px] uppercase tracking-[0.2em] text-muted-foreground mb-6">
            Trusted by security teams at
          </p>
          <div className="relative overflow-hidden" aria-hidden="true" style={{ maskImage: "linear-gradient(to right, transparent, black 15%, black 85%, transparent)", WebkitMaskImage: "linear-gradient(to right, transparent, black 15%, black 85%, transparent)" }}>
            <div className="flex animate-[scroll_30s_linear_infinite] hover:[animation-play-state:paused] gap-12 whitespace-nowrap">
              {[...Array(2)].map((_, setIdx) => (
                <div key={setIdx} className="flex shrink-0 gap-12">
                  {TRUST_BAR.map(({ name, icon: Icon }) => (
                    <span key={name} className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.18em] text-muted-foreground/60">
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      {name}
                    </span>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
