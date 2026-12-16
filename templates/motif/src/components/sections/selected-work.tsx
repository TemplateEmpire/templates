/*
 * Selected work — three-up case-study grid.
 *
 * Entry animations use <RevealOnScroll> for adaptive desktop whileInView /
 * mobile CSS keyframe. Below-fold scope only; the hero above stays
 * CSS-first. <RevealOnScroll> is a Client Component and self-bounds the
 * client tree — this wrapper remains a Server Component.
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CaseStudyCard } from "@/components/work/case-study-card";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { CASE_STUDIES } from "@/lib/site";

export function SelectedWork() {
  return (
    <section
      className="py-[var(--spacing-section)] bg-[var(--bg-base)]"
      aria-labelledby="selected-work-heading"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {/* Header */}
        <div className="flex items-center md:items-end justify-center md:justify-between mb-14 flex-wrap gap-4 text-center md:text-left">
          <div className="flex flex-col gap-3 items-center md:items-start">
            <RevealOnScroll variant="fade-up">
              <span
                className="text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium uppercase"
                style={{ letterSpacing: "var(--tracking-label)" }}
              >
                Selected work
              </span>
            </RevealOnScroll>
            <RevealOnScroll variant="fade-up" delayMs={100}>
              <h2
                id="selected-work-heading"
                className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)]"
                style={{
                  fontSize: "var(--fs-3xl)",
                  lineHeight: 0.95,
                  letterSpacing: "var(--tracking-display)",
                }}
              >
                Work that moved the needle.
              </h2>
            </RevealOnScroll>
          </div>
          <RevealOnScroll variant="fade-up" delayMs={200}>
            <Link
              href="/work/"
              className="inline-flex items-center gap-2 text-[var(--accent-text)] hover:text-[var(--accent)] transition-colors text-[length:var(--fs-sm)] font-medium"
            >
              View all work
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </RevealOnScroll>
        </div>

        {/* Three-up grid — all case studies */}
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          role="list"
          aria-label="Case studies"
        >
          {CASE_STUDIES.map((study, i) => (
            <div role="listitem" key={study.slug}>
              <RevealOnScroll variant="fade-up" delayMs={300 + i * 120}>
                <CaseStudyCard study={study} />
              </RevealOnScroll>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
