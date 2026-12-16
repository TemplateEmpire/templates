/*
 * Process preview.
 * Five-phase strip teasing /process. Uses existing PROCESS_STEPS.
 * Renders as a dense horizontal ledger on desktop, stacked on mobile.
 *
 * Entry animations use <RevealOnScroll> for adaptive desktop whileInView /
 * mobile CSS keyframe. Per-row stagger preserved via `delayMs`. The
 * `<li>` retains semantic list membership; the RevealOnScroll wrapper
 * sits inside each `<li>` and carries the visual styling + group hover.
 * Server Component — <RevealOnScroll> self-bounds the client tree.
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { PROCESS_STEPS } from "@/lib/site";

export function ProcessPreview() {
  return (
    <section
      className="py-[var(--spacing-section)] bg-[var(--bg-base)]"
      aria-labelledby="process-preview-heading"
    >
      <div className="mx-auto max-w-7xl px-5 md:px-8">
        {/* Header */}
        <div className="flex items-center md:items-end justify-center md:justify-between mb-14 flex-wrap gap-4 text-center md:text-left">
          <div className="flex flex-col gap-3 max-w-2xl items-center md:items-start">
            <RevealOnScroll variant="fade-up">
              <span
                className="text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium uppercase"
                style={{ letterSpacing: "var(--tracking-label)" }}
              >
                Process
              </span>
            </RevealOnScroll>
            <RevealOnScroll variant="fade-up" delayMs={100}>
              <h2
                id="process-preview-heading"
                className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)]"
                style={{
                  fontSize: "var(--fs-3xl)",
                  lineHeight: 0.95,
                  letterSpacing: "var(--tracking-display)",
                }}
              >
                Five phases.<br />
                Zero handoffs.
              </h2>
            </RevealOnScroll>
          </div>
          <RevealOnScroll variant="fade-up" delayMs={200}>
            <Link
              href="/process/"
              className="inline-flex items-center gap-2 text-[var(--accent-text)] hover:text-[var(--accent)] transition-colors text-[length:var(--fs-sm)] font-medium"
            >
              Full methodology
              <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </RevealOnScroll>
        </div>

        {/* Phase ledger */}
        <ol
          className="border-t border-[var(--border-subtle)]"
          aria-label="Five phases"
        >
          {PROCESS_STEPS.map((step, i) => (
            <li key={step.number}>
              <RevealOnScroll
                variant="fade-up"
                delayMs={300 + i * 80}
                className="group grid grid-cols-12 gap-4 md:gap-8 py-7 border-b border-[var(--border-subtle)] hover:border-[var(--accent-border)] transition-colors"
              >
                <div className="col-span-2 md:col-span-1">
                  <span
                    className="text-[var(--accent-text)] font-[family-name:var(--font-display)] font-semibold"
                    style={{
                      fontSize: "var(--fs-md)",
                      letterSpacing: "var(--tracking-heading)",
                    }}
                    aria-hidden="true"
                  >
                    {step.number}
                  </span>
                </div>
                <div className="col-span-10 md:col-span-3">
                  <h3
                    className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent-text)] transition-colors"
                    style={{
                      fontSize: "var(--fs-lg)",
                      letterSpacing: "var(--tracking-heading)",
                    }}
                  >
                    {step.title}
                  </h3>
                </div>
                <div className="col-span-12 md:col-span-6 md:col-start-5">
                  <p className="text-[var(--text-secondary)] text-[length:var(--fs-sm)] leading-relaxed line-clamp-2">
                    {step.description}
                  </p>
                </div>
                <div className="col-span-12 md:col-span-2 md:text-right">
                  <span className="text-[var(--text-tertiary)] text-[length:var(--fs-sm)]">
                    {step.duration}
                  </span>
                </div>
              </RevealOnScroll>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
