/*
 * Closing CTA. Stark typographic composition,
 * single primary action. No borders, no shine, no decoration. The
 * typography is the image.
 *
 * Entry animations use <RevealOnScroll> for adaptive desktop whileInView /
 * mobile CSS keyframe. Per-block stagger preserved via `delayMs`.
 * `<Magnetic>` remains a Client Component for its cursor-tracking spring.
 * Server Component — <RevealOnScroll> self-bounds the client tree.
 */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/ui/magnetic";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { CONTACT } from "@/lib/site";

export function StudioCta() {
  return (
    <section
      className="py-[var(--spacing-section)] bg-[var(--bg-deep)] border-t border-[var(--border-subtle)] relative overflow-hidden"
      aria-labelledby="cta-heading"
    >
      {/* Single lime accent moment */}
      <div
        className="pointer-events-none absolute -bottom-40 -right-40 w-[600px] h-[600px] rounded-full blur-[160px]"
        aria-hidden="true"
        style={{ background: "var(--accent-glow)", opacity: 0.4 }}
      />

      <div className="relative mx-auto max-w-7xl px-5 md:px-8 text-center md:text-left">
        <RevealOnScroll variant="fade-up">
          <span
            className="block text-[var(--accent-text)] text-[length:var(--fs-sm)] font-medium uppercase mb-10"
            style={{ letterSpacing: "var(--tracking-label)" }}
          >
            Let&apos;s begin
          </span>
        </RevealOnScroll>

        <RevealOnScroll variant="fade-up" delayMs={120}>
          <h2
            id="cta-heading"
            className="font-[family-name:var(--font-display)] font-semibold text-[var(--text-primary)] mb-12 max-w-full md:max-w-[16ch] mx-auto md:mx-0"
            style={{
              fontSize: "var(--fs-5xl)",
              lineHeight: 0.9,
              letterSpacing: "var(--tracking-display)",
            }}
          >
            Tell us what you&apos;re{" "}
            <span style={{ color: "var(--accent)" }}>building.</span>
          </h2>
        </RevealOnScroll>

        <RevealOnScroll
          variant="fade-up"
          delayMs={240}
          className="flex flex-wrap items-center justify-center md:justify-start gap-4 mb-14"
        >
          <Magnetic strength={0.3} radius={140}>
            <Button asChild size="lg">
              <Link href="/contact/">
                Start a project
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </Button>
          </Magnetic>
          <Button asChild variant="ghost" size="lg">
            <Link href="/work/">See our work</Link>
          </Button>
        </RevealOnScroll>

        <RevealOnScroll
          variant="fade-up"
          delayMs={360}
          className="grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-[var(--border-subtle)] pt-8 max-w-3xl"
        >
          <div>
            <p
              className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] uppercase mb-1"
              style={{ letterSpacing: "var(--tracking-label)" }}
            >
              New business
            </p>
            <a
              href={`mailto:${CONTACT.new}`}
              className="text-[var(--text-primary)] text-[length:var(--fs-sm)] hover:text-[var(--accent-text)] transition-colors"
            >
              {CONTACT.new}
            </a>
          </div>
          <div>
            <p
              className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] uppercase mb-1"
              style={{ letterSpacing: "var(--tracking-label)" }}
            >
              Capacity
            </p>
            <p className="text-[var(--text-primary)] text-[length:var(--fs-sm)]">
              6–8 projects per year
            </p>
          </div>
          <div>
            <p
              className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] uppercase mb-1"
              style={{ letterSpacing: "var(--tracking-label)" }}
            >
              Response
            </p>
            <p className="text-[var(--text-primary)] text-[length:var(--fs-sm)]">
              Within one business day
            </p>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
