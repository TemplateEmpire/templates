"use client";

import { useRef } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Zap, Kanban, GanttChartSquare, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextScramble } from "@/components/ui/text-scramble";
import { fadeUp, stagger, VIEWPORT } from "@/lib/motion";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { useSplitReveal, useParallaxLayers } from "@/lib/gsap-toolkit";
import { OrbitPaths } from "@/components/ui/orbit-paths";
import { AmbientGlow } from "@/components/ui/ambient-glow";

// Mini kanban preview with GSAP stagger entrance
function KanbanPreview() {
  const boardRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
      if (prefersReduced) return;

      gsap.fromTo(
        ".kanban-card",
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.07,
          delay: 0.6,
          ease: "power2.out",
        }
      );
    },
    { scope: boardRef }
  );

  const cols = [
    {
      label: "In Progress",
      color: "var(--brand-teal)",
      cards: [
        { id: "ORB-241", title: "Realtime presence indicators", pts: 8, urgent: true },
        { id: "ORB-238", title: "iOS Safari drag fix", pts: 5, urgent: true },
      ],
    },
    {
      label: "In Review",
      color: "var(--brand-accent-solid)",
      cards: [
        { id: "ORB-239", title: "Dependency arrows on timeline", pts: 8, urgent: false },
        { id: "API-87", title: "Webhook delivery retry", pts: 5, urgent: false },
      ],
    },
    {
      label: "Done",
      color: "var(--status-done)",
      cards: [
        { id: "ORB-236", title: "Keyboard shortcut system", pts: 5, urgent: false },
        { id: "API-85", title: "OAuth 2.0 PKCE flow", pts: 8, urgent: false },
      ],
    },
  ];

  return (
    <div ref={boardRef} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] overflow-hidden shadow-2xl shadow-[var(--brand-accent-glow)]">
      {/* Window chrome */}
      <div className="flex items-center gap-1.5 px-4 py-3 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]">
        <span className="h-3 w-3 rounded-full bg-[var(--glow-priority-urgent-strong)]" />
        <span className="h-3 w-3 rounded-full bg-[var(--glow-priority-medium-strong)]" />
        <span className="h-3 w-3 rounded-full bg-[var(--glow-status-done-strong)]" />
        <span className="ml-3 text-xs text-[var(--text-tertiary)]">Orbit Core: Sprint 8</span>
        <span className="ml-auto flex items-center gap-1 text-[10px] text-[var(--brand-teal)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--brand-teal)] animate-pulse" />
          3 online
        </span>
      </div>

      {/* Board columns */}
      <div className="flex gap-3 p-4 overflow-x-auto hide-scrollbar">
        {cols.map((col) => (
          <div key={col.label} className="w-52 shrink-0">
            <div className="flex items-center gap-2 mb-2">
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: col.color }} />
              <span className="text-xs font-medium text-[var(--text-secondary)]">{col.label}</span>
              <span className="ml-auto text-[10px] text-[var(--text-tertiary)]">{col.cards.length}</span>
            </div>
            <div className="flex flex-col gap-2">
              {col.cards.map((card) => (
                <div
                  key={card.id}
                  className="kanban-card rounded-lg bg-[var(--bg-elevated)] border border-[var(--border-subtle)] p-3 hover:border-[var(--border-strong)] transition-colors cursor-default"
                >
                  <p className="text-xs text-[var(--text-primary)] leading-snug mb-2">{card.title}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-[var(--text-tertiary)]">{card.id}</span>
                    {card.urgent && (
                      <span className="text-[9px] font-medium px-1 py-0.5 rounded bg-[var(--glow-priority-urgent-soft)] text-[var(--status-urgent-text)]">
                        URGENT
                      </span>
                    )}
                    <span className="ml-auto text-[10px] text-[var(--text-tertiary)] bg-[var(--bg-overlay)] px-1.5 py-0.5 rounded">
                      {card.pts}p
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

const STATS = [
  { value: 5, suffix: "", label: "Free seats", icon: Users },
  { value: 1, suffix: " click", label: "To import your issues", icon: Zap },
  { value: 4, suffix: " views", label: "Of the same work", icon: Kanban },
  { value: 2, suffix: " min", label: "To set up", icon: GanttChartSquare },
];

export function Hero() {
  const headlineRef = useSplitReveal({
    type: "words",
    stagger: 0.04,
    duration: 0.35,
    fromY: 16,
    rotateX: 0,
  });

  const parallaxRef = useParallaxLayers({
    layers: [
      { selector: ".parallax-grid", speed: -0.1 },
      { selector: ".parallax-glow", speed: -0.05 },
    ],
  });

  return (
    <section
      ref={parallaxRef as React.RefObject<HTMLElement>}
      className="relative overflow-hidden bg-[var(--bg-deep)]"
    >
      <OrbitPaths className="absolute inset-0 z-0 text-[var(--brand-accent)]" />

      {/* Background grid */}
      <div
        aria-hidden="true"
        className="parallax-grid pointer-events-none absolute inset-0 z-[1]"
        style={{
          backgroundImage:
            "linear-gradient(var(--border-subtle) 1px, transparent 1px), linear-gradient(90deg, var(--border-subtle) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
          maskImage: "radial-gradient(ellipse 85% 70% at 50% 0%, black, transparent)",
        }}
      />

      {/* Violet glow — WebGL in dark mode, CSS fallback in light */}
      <div className="hidden dark:block absolute inset-0 z-[2]">
        <AmbientGlow
          color={[0.36, 0.22, 0.93]}
          centre={[0.5, 0.15]}
          radius={[0.55, 0.4]}
          intensity={0.25}
          transparent
        />
      </div>
      <div
        aria-hidden="true"
        className="parallax-glow dark:hidden pointer-events-none absolute top-[-180px] left-1/2 -translate-x-1/2 h-[480px] w-[680px] rounded-full blur-3xl opacity-25 z-[2]"
        style={{ backgroundImage: "radial-gradient(ellipse, var(--brand-accent-solid) 0%, transparent 70%)" }}
      />

      <div className="relative z-10 mx-auto max-w-6xl px-4 sm:px-6 pt-20 pb-10 md:pt-28 md:pb-12">
        <motion.div
          variants={stagger(0.1)}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center text-center"
        >
          {/* Badge */}
          <motion.div variants={fadeUp}>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-accent-solid)]/30 bg-[var(--brand-accent-subtle)] px-3 py-1 text-xs font-medium text-[var(--brand-accent-text)] mb-6">
              <Zap size={10} strokeWidth={3} />
              Now with GitHub auto-sync
            </span>
          </motion.div>

          {/* Headline — useSplitReveal: words, fast stagger */}
            <h1
              ref={headlineRef as React.RefObject<HTMLHeadingElement>}
              className="text-5xl font-bold md:text-7xl tracking-tight max-w-3xl leading-[1.05] text-[var(--text-primary)]"
            >
              Ship faster. Multiply your{" "}
              <span className="text-[var(--brand-accent-text)]">
                impact.
              </span>
            </h1>
          {/* Subhead */}
          <motion.p
            variants={fadeUp}
            className="mt-5 text-base md:text-lg text-[var(--text-secondary)] max-w-xl leading-relaxed"
          >
            Kanban, timelines, sprints, and issue tracking, all connected.
            Your team ships on Friday and{" "}
            <span className="text-[var(--text-primary)]">actually means it.</span>
          </motion.p>

          {/* CTA row */}
          <motion.div variants={fadeUp} className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Button size="lg" asChild>
                <Link href="/register/">
                  Start free, no credit card
                  <ArrowRight size={15} />
                </Link>
              </Button>
            <Button variant="secondary" size="lg" asChild>
              <Link href="/app/">Live demo</Link>
            </Button>
          </motion.div>

          {/* Social proof micro */}
          <motion.p variants={fadeUp} className="mt-4 text-xs text-[var(--text-tertiary)]">
            Free for up to 5 seats
          </motion.p>

          {/* Stats bar */}
          <motion.div
            variants={stagger(0.08)}
            initial="hidden"
            animate="visible"
            className="mt-14 grid grid-cols-2 md:grid-cols-4 gap-6 w-full max-w-2xl"
          >
            {STATS.map(({ value, suffix, label }) => (
              <motion.div key={label} variants={fadeUp} className="flex flex-col items-center gap-1">
                <span className="text-2xl md:text-3xl font-bold text-[var(--text-primary)]">
                  <TextScramble charset="numbers" speed={20}>
                    {`${value.toLocaleString("en-US")}${suffix}`}
                  </TextScramble>
                </span>
                <span className="text-xs text-[var(--text-tertiary)] text-center">{label}</span>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>

        {/* Kanban preview */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          animate="visible"
          className="mt-16 max-w-3xl mx-auto"
          viewport={VIEWPORT}
        >
          <KanbanPreview />
        </motion.div>
      </div>
    </section>
  );
}
