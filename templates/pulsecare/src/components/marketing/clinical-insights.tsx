"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { CheckCircle2 } from "lucide-react";
import { gsap } from "@/lib/gsap";
import { useMotionSafe } from "@/lib/motion";
import { usePathDraw } from "@/lib/gsap-toolkit";
import { InteractiveMedicalChart } from "@/components/ui/interactive-medical-chart";
import { NumberTicker } from "@/components/ui/number-ticker";
import { SITE_CONFIG } from "@/config/site";

/* ── chart data ──────────────────────────────────────────────────────── */

const HEART_RATE_DATA = [
  { date: "Mar 01", value: 72 },
  { date: "Mar 02", value: 75 },
  { date: "Mar 03", value: 68 },
  { date: "Mar 04", value: 70 },
  { date: "Mar 05", value: 82 },
  { date: "Mar 06", value: 74 },
  { date: "Mar 07", value: 71 },
];

const SPO2_DATA = [
  { date: "Mar 01", value: 98 },
  { date: "Mar 02", value: 97 },
  { date: "Mar 03", value: 99 },
  { date: "Mar 04", value: 98 },
  { date: "Mar 05", value: 96 },
  { date: "Mar 06", value: 98 },
  { date: "Mar 07", value: 99 },
];

const BP_DATA = [
  { date: "Mar 01", value: 122 },
  { date: "Mar 02", value: 118 },
  { date: "Mar 03", value: 125 },
  { date: "Mar 04", value: 120 },
  { date: "Mar 05", value: 130 },
  { date: "Mar 06", value: 119 },
  { date: "Mar 07", value: 121 },
];

const RESP_DATA = [
  { date: "Mar 01", value: 16 },
  { date: "Mar 02", value: 15 },
  { date: "Mar 03", value: 17 },
  { date: "Mar 04", value: 16 },
  { date: "Mar 05", value: 18 },
  { date: "Mar 06", value: 15 },
  { date: "Mar 07", value: 16 },
];

const CHARTS = [
  { title: "Heart Rate", unit: "bpm", data: HEART_RATE_DATA, color: "var(--vital-hr)" },
  { title: "SpO₂ Levels", unit: "%", data: SPO2_DATA, color: "var(--vital-spo2)" },
  { title: "Blood Pressure", unit: "mmHg", data: BP_DATA, color: "var(--vital-bp, var(--viz-purple))" },
  { title: "Resp. Rate", unit: "br/min", data: RESP_DATA, color: "var(--vital-resp, var(--viz-green))" },
];

const FEATURES = [
  "Longitudinal trend visualization",
  "Automated baseline detection",
  "Interactive hover-for-detail charts",
  "Clinical range alerting",
  "Multi-patient cohort comparison",
  "Export to PDF & EHR systems",
];

const STATS = [
  { value: 14, suffix: "M+", label: "Data points analyzed daily" },
  { value: 94, suffix: "%", label: "Early anomaly detection" },
  { value: 2.3, suffix: "×", label: "Faster clinical decisions", decimals: 1 },
];

/* ── component ──────────────────────────────────────────────────────── */

export function ClinicalInsights() {
  const sectionRef = useRef<HTMLElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const motionSafe = useMotionSafe();
  const vitalsSvgRef = usePathDraw({ duration: 2.5, ease: "power2.inOut" });

  useGSAP(
    () => {
      if (!motionSafe) return;

      const left = leftRef.current;
      const charts = gsap.utils.toArray<HTMLElement>(
        "[data-ci-chart]",
        sectionRef.current ?? undefined,
      );
      const stats = gsap.utils.toArray<HTMLElement>(
        "[data-ci-stat]",
        sectionRef.current ?? undefined,
      );

      if (!left || charts.length === 0) return;

      // Fire-and-forget IntersectionObserver — no ScrollTrigger pinning (avoids Lenis conflicts)
      gsap.set(left, { opacity: 0, x: -32 });
      gsap.set(charts, { opacity: 0, y: 28 });
      gsap.set(stats, { opacity: 0, y: 16 });

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (!entry?.isIntersecting) return;
          observer.disconnect();

          const tl = gsap.timeline();
          tl
            .to(left, { opacity: 1, x: 0, duration: 0.6, ease: "power2.out" })
            .to(charts, { opacity: 1, y: 0, duration: 0.5, stagger: { amount: 0.4 }, ease: "power2.out" }, "-=0.3")
            .to(stats, { opacity: 1, y: 0, duration: 0.4, stagger: { amount: 0.25 }, ease: "power2.out" }, "-=0.2");
        },
        { threshold: 0.2 },
      );

      if (sectionRef.current) observer.observe(sectionRef.current);
      return () => observer.disconnect();
    },
    { scope: sectionRef },
  );

  return (
    <section
      ref={sectionRef as React.RefObject<HTMLElement>}
      className="relative bg-background overflow-hidden"
      style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}
      aria-labelledby="insights-heading"
    >
      {/* Radial glow */}
      <div
        className="absolute inset-0 pointer-events-none"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 55% 70% at 20% 50%, var(--glow-soft), transparent 70%)",
        }}
      />

      {/* Decorative vitals trace */}
      <svg
        ref={vitalsSvgRef}
        className="absolute left-4 top-16 h-32 w-64 text-primary/8 pointer-events-none lg:left-12 lg:top-12 lg:h-40 lg:w-80"
        viewBox="0 0 320 120"
        fill="none"
        aria-hidden="true"
      >
        <polyline
          points="0,60 40,60 50,60 60,20 70,100 80,40 90,60 130,60 140,60 150,20 160,100 170,40 180,60 220,60 230,60 240,20 250,100 260,40 270,60 320,60"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 items-center gap-16 lg:grid-cols-2">

          {/* ── Left — content ── */}
          <div ref={leftRef}>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/8 px-4 py-1.5 text-sm font-medium text-primary">
              <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
              Advanced Data Viz
            </div>

            <h2
              id="insights-heading"
              className="text-4xl font-bold tracking-tight text-foreground sm:text-5xl"
              style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
            >
              Clinical insights at your fingertips
            </h2>

            <p className="mt-6 text-lg leading-relaxed text-muted-foreground">
              Don&apos;t just collect data: understand it. {SITE_CONFIG.name} provides
              longitudinal trend analysis for every patient, helping you spot
              deviations from baseline before they become critical.
            </p>

            <ul className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {FEATURES.map((item) => (
                <li key={item} className="flex items-center gap-2.5 text-sm text-muted-foreground">
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>

            {/* Stats */}
            <div className="mt-10 grid grid-cols-3 gap-4 border-t border-border pt-8">
              {STATS.map((s) => (
                <div key={s.label} data-ci-stat className="text-center">
                  <p className="text-2xl font-bold text-foreground sm:text-3xl">
                    <NumberTicker
                      value={s.value}
                      decimals={s.decimals ?? 0}
                      suffix={s.suffix}
                    />
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ── Right — 2×2 chart grid ── */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            {CHARTS.map((chart) => (
              <div key={chart.title} data-ci-chart>
                <InteractiveMedicalChart
                  title={chart.title}
                  unit={chart.unit}
                  data={chart.data}
                  color={chart.color}
                />
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}
