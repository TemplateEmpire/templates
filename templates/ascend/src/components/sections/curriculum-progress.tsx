"use client";

import { useEffect } from "react";
import { useScrubTimeline } from "@/lib/gsap-toolkit";

const MILESTONES = [
  { label: "Foundations", pct: 100, color: "var(--brand-accent-text)" },
  { label: "Core Concepts", pct: 78, color: "var(--brand-accent-text)" },
  { label: "Advanced Modules", pct: 52, color: "var(--brand-blue)" },
  { label: "Capstone Project", pct: 28, color: "var(--brand-blue)" },
  { label: "Certification", pct: 10, color: "var(--brand-xp)" },
];

/**
 * Curriculum progress section — progress bars fill as the user scrolls
 * through the section, powered by useScrubTimeline from gsap-toolkit.
 */
export function CurriculumProgress() {
  const { containerRef, timelineRef } = useScrubTimeline({
    start: "top 80%",
    end: "bottom 30%",
    scrub: 1,
  });

  useEffect(() => {
    // Wait a frame so the timeline is created by useScrubTimeline's useGSAP
    const id = requestAnimationFrame(() => {
      const tl = timelineRef.current;
      if (!tl) return;

      const fills = containerRef.current?.querySelectorAll<HTMLElement>(
        ".progress-fill",
      );
      if (!fills?.length) return;

      fills.forEach((bar, i) => {
        const target = Number(bar.dataset.target ?? 0);
        tl.fromTo(
          bar,
          { width: "0%" },
          { width: `${target}%`, duration: 1, ease: "power1.out" },
          i * 0.15,
        );
      });
    });

    return () => cancelAnimationFrame(id);
  }, [containerRef, timelineRef]);

  return (
    <section
      ref={containerRef as React.RefObject<HTMLElement>}
      className="cv-auto bg-(--bg-elevated)"
      aria-labelledby="curriculum-heading"
      style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}
    >
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <p className="text-sm font-semibold uppercase tracking-widest text-(--brand-accent-text) mb-3">
            Learning journey
          </p>
          <h2
            id="curriculum-heading"
            className="text-3xl font-bold text-(--text-primary) sm:text-4xl"
          >
            Track your curriculum progress
          </h2>
          <p className="mt-4 text-lg text-(--text-secondary) max-w-lg mx-auto">
            Scroll to see how learners advance through each stage of the
            programme, from foundations to certification.
          </p>
        </div>

        <ol className="space-y-8">
          {MILESTONES.map((m) => (
            <li key={m.label}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-semibold text-(--text-primary)">
                  {m.label}
                </span>
                <span className="text-xs font-bold" style={{ color: m.color }}>
                  {m.pct}%
                </span>
              </div>
              <div className="h-2.5 w-full rounded-full overflow-hidden bg-(--brand-indigo-muted)">
                <div
                  className="progress-fill h-full rounded-full"
                  data-target={m.pct}
                  style={{ width: "0%", background: m.color }}
                />
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
