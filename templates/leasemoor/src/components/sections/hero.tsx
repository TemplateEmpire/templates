"use client";

/* Stays "use client" because:
   - useScroll + useTransform drive the bg parallax (runtime state)
   - useSplitReveal targets a ref (GSAP)
   - HeroPropertyCarousel + AmbientGlow + FloatingLinesBg are Client-only.

   Entry animations (badge, headline, sub, CTAs, trust line, stats) have
   been migrated to `.animate-fade-up` / `.animate-scale-in` CSS utilities
   in globals.css. Only the parallax motion.div remains as a Motion node. */
import { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowRight, MapPin, TrendingUp, Users, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { NumberTicker } from "@/components/ui/number-ticker";
import { useMotionSafe } from "@/lib/motion";
import { useSplitReveal } from "@/lib/gsap-toolkit";
import { FloatingLinesBg } from "@/components/ui/floating-lines-bg";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { HeroPropertyCarousel } from "./hero-property-carousel";

const STATS = [
  { label: "Lead stages", value: 6, prefix: "", suffix: "", decimals: 0, icon: Building2 },
  { label: "Seats on Brokerage", value: 25, prefix: "", suffix: "", decimals: 0, icon: Users },
  { label: "Free trial days", value: 14, prefix: "", suffix: "", decimals: 0, icon: TrendingUp },
  { label: "Workspace for every lease", value: 1, prefix: "", suffix: "", decimals: 0, icon: MapPin },
];

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export default function Hero() {
  const ref = useRef<HTMLElement>(null);
  const shouldAnimate = useMotionSafe();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const bgY = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);

  const headlineRef = useSplitReveal({
    type: "words",
    stagger: 0.06,
    duration: 0.5,
  });

  return (
    <section
      ref={ref}
      className="relative flex flex-col items-center justify-center overflow-hidden px-4"
      style={{ minHeight: "clamp(600px, 100dvh, 1200px)", paddingTop: "clamp(5rem, 10dvh, 8rem)", paddingBottom: "clamp(3rem, 6dvh, 5rem)" }}
      aria-label="Hero"
    >
      {/* Dark image backdrop with parallax (runtime scroll-linked motion — kept on Motion) */}
      <motion.div
        className="absolute inset-0 z-0"
        style={shouldAnimate ? { y: bgY } : {}}
        aria-hidden="true"
      >
        {/* Gradient overlay — dark-luxury feel */}
        <div
          className="absolute inset-0 z-10"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, var(--surface-scrim-85) 0%, var(--surface-scrim-55) 40%, var(--surface-scrim-90) 100%)",
          }}
        />
        {/* Property backdrop image placeholder (editorial dark cityscape) */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage:
              "linear-gradient(135deg, var(--surface-12c) 0%, var(--surface-07) 35%, var(--surface-10c) 65%, var(--surface-08a) 100%)",
          }}
        />
      </motion.div>

      {/* WebGL ambient glow — Sky Blue (hue 225, matches --brand-accent) */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        <AmbientGlow
          color={[0.224, 0.705, 0.866]}
          centre={[0.5, 0.35]}
          radius={[0.55, 0.4]}
          intensity={0.10}
        />
      </div>

      {/* Floating architectural lines background */}
      <FloatingLinesBg className="absolute inset-0 z-0 opacity-[0.10]" />

      {/* Map grid overlay — subtle PropTech aesthetic */}
      <div
        className="absolute inset-0 z-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(var(--accent-line) 1px, transparent 1px), linear-gradient(90deg, var(--accent-line) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }}
        aria-hidden="true"
      />

      {/* Content */}
      <div className="relative z-10 mx-auto max-w-5xl text-center">
        {/* Pre-badge */}
        <div className="animate-fade-up mb-6 flex justify-center">
          <Badge variant="outline" className="px-4 py-1.5 text-xs tracking-wide gap-2">
            <span
              className="inline-block h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: "var(--status-active)" }}
            />
            Every listing, lead and lease in one place
          </Badge>
        </div>

        {/* Headline — useSplitReveal drives its own intro animation via GSAP */}
        <h1
          ref={headlineRef as React.RefObject<HTMLHeadingElement>}
          className="font-display text-(length:--step-4) font-bold leading-[1.05] tracking-tight sm:text-(length:--step-5)"
          style={{ color: "var(--text-primary)" }}
        >
          The platform that closes deals faster.
        </h1>

        {/* Sub */}
        <p
          className="animate-fade-up mx-auto mt-6 max-w-2xl text-(length:--step-1) leading-relaxed"
          style={{ color: "var(--text-secondary)", animationDelay: "70ms" }}
        >
          Manage all your listings, leads, and showings from a single workspace.
          Built for modern real estate teams who demand more than a spreadsheet.
        </p>

        {/* CTAs */}
        <div
          className="animate-fade-up mt-10 flex flex-col sm:flex-row items-center justify-center gap-4"
          style={{ animationDelay: "140ms" }}
        >
          <Link href="/register/">
            <Button size="xl">
              Start free trial
              <ArrowRight size={18} />
            </Button>
          </Link>
          {IS_DEMO ? (
            <Link href="/dashboard/">
              <Button size="xl" variant="outline">
                Live Demo
              </Button>
            </Link>
          ) : (
            <Link href="/about/#contact">
              <Button size="xl" variant="outline">
                Book a demo
              </Button>
            </Link>
          )}
        </div>

        {/* Trust line */}
        <p
          className="animate-fade-up mt-5 text-sm"
          style={{ color: "var(--text-tertiary)", animationDelay: "210ms" }}
        >
          Free 14-day trial &middot; No credit card required &middot; Cancel anytime
        </p>

        {/* App preview card */}
        <div
          className="animate-scale-in relative mt-14 mx-auto max-w-4xl"
          style={{ animationDelay: "500ms", animationDuration: "0.7s" }}
        >
          {/* glow behind card */}
          <div
            className="absolute -inset-8 rounded-3xl opacity-20 blur-3xl"
            style={{
              backgroundImage: "radial-gradient(ellipse at center, var(--brand-accent) 0%, transparent 70%)",
            }}
            aria-hidden="true"
          />
          <div
            className="relative rounded-2xl overflow-hidden border"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--scrim-white-12)",
              boxShadow: "var(--shadow-window)",
            }}
          >
            {/* Mock dashboard header */}
            <div
              className="flex items-center justify-between px-4 py-3 border-b"
              style={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--scrim-white-08)" }}
            >
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--status-danger)" }} />
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--status-pending)" }} />
                <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: "var(--status-active)" }} />
              </div>
              <span className="text-xs font-mono" style={{ color: "var(--text-tertiary)" }}>
                leasemoor.example/dashboard
              </span>
              <div className="w-14" />
            </div>

            {/* Mock dashboard content grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-px bg-[var(--scrim-white-06)]" aria-hidden="true">
              {[
                { label: "Active Listings", value: "16", color: "var(--brand-accent)" },
                { label: "Revenue MTD", value: "$284K", color: "var(--status-active-text)" },
                { label: "Pipeline Leads", value: "34", color: "var(--chart-2-text)" },
                { label: "Showings / Week", value: "12", color: "var(--status-pending-text)" },
              ].map((kpi) => (
                <div
                  key={kpi.label}
                  className="p-4 sm:p-5"
                  style={{ backgroundColor: "var(--bg-surface)" }}
                >
                  <p className="text-xs mb-1" style={{ color: "var(--text-tertiary)" }}>
                    {kpi.label}
                  </p>
                  <p className="text-xl font-bold font-display" style={{ color: kpi.color }}>
                    {kpi.value}
                  </p>
                </div>
              ))}
            </div>

            {/* Property row preview */}
            <div className="px-4 sm:px-5 py-4 space-y-2" aria-hidden="true">
              {["Modern Penthouse · 3bd · $2.85M", "Pacific Heights Townhome · 4bd · $3.2M", "Noe Valley Craftsman · 4bd · $1.49M"].map((row, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg px-3 py-2.5"
                  style={{ backgroundColor: "var(--bg-elevated)" }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="h-7 w-7 rounded-lg flex items-center justify-center"
                      style={{ backgroundColor: "var(--brand-accent-subtle)" }}
                    >
                      <Building2 size={12} style={{ color: "var(--brand-accent-text)" }} />
                    </div>
                    <span className="text-xs" style={{ color: "var(--text-primary)" }}>{row}</span>
                  </div>
                  <span
                    className="text-xs px-2 py-0.5 rounded-full"
                    style={{
                      backgroundColor: i === 0 ? "var(--brand-accent-subtle)" : i === 1 ? "var(--glow-warning-soft)" : "var(--glow-info-faint)",
                      color: i === 0 ? "var(--brand-accent-text)" : i === 1 ? "var(--status-pending-text)" : "var(--status-sold-text)",
                    }}
                  >
                    {i === 0 ? "Active" : i === 1 ? "Pending" : "Offer"}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Property carousel */}
      <div className="relative z-10 mt-12 mx-auto w-full max-w-4xl px-4 sm:px-6">
        <HeroPropertyCarousel />
      </div>

      {/* Stats bar */}
      <div
        className="relative z-10 mt-20 mx-auto w-full max-w-4xl"
        role="region"
        aria-label="Platform statistics"
      >
        <div
          className="grid grid-cols-2 md:grid-cols-4 gap-px rounded-2xl overflow-hidden border"
          style={{ borderColor: "var(--scrim-white-08)", backgroundColor: "var(--scrim-white-04)" }}
        >
          {STATS.map((stat, i) => {
            const Icon = stat.icon;
            return (
              <div
                key={stat.label}
                className="animate-fade-up flex flex-col items-center gap-2 px-4 py-6 text-center"
                style={{ backgroundColor: "var(--bg-surface)", animationDelay: `${600 + i * 70}ms` }}
              >
                <Icon size={18} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
                <p
                  className="text-2xl font-bold font-display leading-none"
                  style={{ color: "var(--text-primary)" }}
                >
                  <NumberTicker
                    value={stat.value}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                    decimals={stat.decimals}
                  />
                </p>
                <p className="text-xs leading-snug" style={{ color: "var(--text-secondary)" }}>
                  {stat.label}
                </p>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
