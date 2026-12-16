"use client";

import { useEffect } from "react";
import { motion } from "motion/react";
import {
  Kanban,
  GanttChartSquare,
  GitBranch,
  BarChart2,
  Bell,
  Users,
} from "lucide-react";
import { fadeUp, stagger, VIEWPORT } from "@/lib/motion";
import { FEATURES } from "@/lib/site";
import { CardHighlighter } from "@/components/ui/card-highlighter";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { BorderGlow } from "@/components/ui/border-glow";
import { useScrubTimeline } from "@/lib/gsap-toolkit";

const ICON_MAP = {
  Kanban,
  GanttChartSquare,
  GitBranch,
  BarChart2,
  Bell,
  Users,
} as const;

export function Features() {
  const { containerRef, timelineRef } = useScrubTimeline({
    start: "top 80%",
    end: "bottom 20%",
    scrub: 1,
  });

  useEffect(() => {
    const tl = timelineRef.current;
    if (!tl) return;

    const cards = containerRef.current?.querySelectorAll(".feature-scrub-card");
    if (!cards?.length) return;

    tl.fromTo(
      cards,
      { opacity: 0, y: 30, scale: 0.96 },
      {
        opacity: 1,
        y: 0,
        scale: 1,
        stagger: 0.08,
        duration: 0.5,
        ease: "power2.out",
      },
    );
  }, [containerRef, timelineRef]);

  return (
    <section
      ref={containerRef as React.RefObject<HTMLElement>}
      id="features"
      className="bg-[var(--bg-base)]"
      style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Section header */}
        <motion.div
          variants={stagger(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
          className="mb-14 text-center"
        >
          <motion.p variants={fadeUp} className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)] mb-3">
            Everything your team needs
          </motion.p>
          <motion.h2 variants={fadeUp} className="text-3xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight max-w-2xl mx-auto">
            Built for the way engineers actually work
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-base text-[var(--text-secondary)] max-w-xl mx-auto">
            No more hacks. No more sync meetings just to check status. Orbit makes the work visible so your team can focus on shipping.
          </motion.p>
        </motion.div>

        {/* Feature grid */}
        <CardHighlighter>
        <motion.div
          variants={stagger(0.07)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {FEATURES.map((feature) => {
            const Icon = ICON_MAP[feature.icon as keyof typeof ICON_MAP];
            return (
              <motion.div
                key={feature.title}
                variants={fadeUp}
                whileHover={{ y: -3, transition: { type: "spring", stiffness: 400, damping: 25 } }}
              >
                <BorderGlow glowColor="var(--p-accent-600)" borderRadius="0.75rem">
                <SpotlightCard
                  spotlightColor="var(--glow-accent-soft)"
                  className="feature-scrub-card card-highlighter-item group rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 hover:border-[var(--brand-accent-solid)]/40 hover:bg-[var(--bg-elevated)] transition-colors cursor-default h-full"
                >
                  <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-[var(--brand-accent-subtle)] text-[var(--brand-accent-text)] group-hover:bg-[var(--brand-accent-solid)] group-hover:text-white transition-all duration-300">
                    {Icon && <Icon size={18} strokeWidth={2} />}
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2 leading-snug">
                    {feature.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {feature.description}
                  </p>
                </SpotlightCard>
                </BorderGlow>
              </motion.div>
            );
          })}
        </motion.div>        </CardHighlighter>      </div>
    </section>
  );
}
