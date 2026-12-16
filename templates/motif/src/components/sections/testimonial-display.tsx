/*
 * Display-scale testimonial block.
 * One featured quote at display type, attribution below, optional link to
 * the source case study. Picks the first testimonial in the array.
 *
 * Entry animations use <RevealOnScroll> for adaptive desktop whileInView /
 * mobile CSS keyframe. Server Component — <RevealOnScroll> self-bounds
 * the client tree.
 */

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { TESTIMONIALS } from "@/lib/site";

export function TestimonialDisplay() {
  const testimonial = TESTIMONIALS[0];
  if (!testimonial) return null;

  return (
    <section
      className="py-[var(--spacing-section)] bg-[var(--bg-deep)] border-y border-[var(--border-subtle)]"
      aria-labelledby="home-testimonial-heading"
    >
      <div className="mx-auto max-w-5xl px-5 md:px-8">
        <RevealOnScroll variant="fade-up">
          <span
            className="block text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium uppercase mb-12"
            style={{ letterSpacing: "var(--tracking-label)" }}
          >
            In their words
          </span>
        </RevealOnScroll>

        <RevealOnScroll variant="fade-up" delayMs={120}>
          <blockquote
            id="home-testimonial-heading"
            className="font-[family-name:var(--font-display)] text-[var(--text-primary)]"
            style={{
              fontSize: "var(--fs-3xl)",
              lineHeight: 1.1,
              letterSpacing: "var(--tracking-heading)",
              fontWeight: 500,
            }}
          >
            <span
              aria-hidden="true"
              style={{ color: "var(--accent)" }}
            >
              &ldquo;
            </span>
            {testimonial.quote}
            <span
              aria-hidden="true"
              style={{ color: "var(--accent)" }}
            >
              &rdquo;
            </span>
          </blockquote>
        </RevealOnScroll>

        <RevealOnScroll variant="fade-up" delayMs={240}>
          <div className="mt-10 flex items-center justify-between gap-6 flex-wrap">
            <div>
              <p className="text-[var(--text-primary)] text-[length:var(--fs-md)] font-medium">
                {testimonial.author}
              </p>
              <p className="text-[var(--text-tertiary)] text-[length:var(--fs-sm)]">
                {testimonial.role}, {testimonial.company} (sample quote)
              </p>
            </div>
            {testimonial.studySlug ? (
              <Link
                href={`/work/${testimonial.studySlug}/`}
                className="inline-flex items-center gap-1 min-h-[24px] py-1 text-[var(--accent-text)] hover:text-[var(--accent)] transition-colors text-[length:var(--fs-sm)]"
              >
                Read the case study
                <ArrowUpRight size={14} aria-hidden="true" />
              </Link>
            ) : null}
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
