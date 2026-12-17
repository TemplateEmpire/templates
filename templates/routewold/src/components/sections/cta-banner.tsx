/* Server Component — composes only Server-safe markup and the imported
   `<RevealOnScroll>` client boundary. Keeping this a Server Component reduces
   client-side JS on the marketing route. The `<RevealOnScroll>` wrapper
   carries its own `"use client"` directive so the client-side animation work
   crosses the boundary correctly. */

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

/*
 * Final CTA — Marketing home §09.
 *
 * Full-bleed conversion banner with a CSS-only radial accent glow pulse and a
 * dual CTA.
 */

export function CtaBanner() {
  return (
    <section
      aria-labelledby="cta-heading"
      className="relative overflow-hidden border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-24 sm:px-6 lg:px-8 md:py-32"
    >
      {/* Radial accent glow — pure CSS, no motion libs required. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "radial-gradient(ellipse at 50% 0%, var(--accent-subtle), transparent 50%)",
        }}
      />

      <div className="relative mx-auto max-w-3xl text-center">
        <RevealOnScroll variant="fade-up">
          <p className="mb-5 font-mono text-xs uppercase tracking-[0.12em] text-[var(--text-tertiary)]">
            Ready when you are
          </p>
        </RevealOnScroll>
        <RevealOnScroll variant="fade-up" delayMs={100}>
          <h2
            id="cta-heading"
            className="font-bold leading-none tracking-[-0.03em] text-[var(--text-primary)]"
            style={{
              fontSize: "var(--fs-4xl)",
              fontFamily: "var(--font-display)",
            }}
          >
            Take the <em className="not-italic text-[var(--accent-text)]">wheel</em>.
          </h2>
        </RevealOnScroll>
        <RevealOnScroll variant="fade-up" delayMs={200}>
          <p
            className="mx-auto mt-5 max-w-[52ch] leading-relaxed text-[var(--text-secondary)]"
            style={{ fontSize: "var(--fs-md)" }}
          >
            14-day free trial, no credit card, no &ldquo;talk to sales&rdquo; gate.
            Bring a fleet of five or fifty thousand. You&rsquo;re live by Friday.
          </p>
        </RevealOnScroll>
        <RevealOnScroll variant="fade-up" delayMs={300} className="mt-8 flex flex-wrap justify-center gap-3">
          <Button size="lg" asChild>
            <Link href="/register/">
              Start free trial
              <ArrowRight className="size-4" aria-hidden="true" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="/contact/">Book a demo</Link>
          </Button>
        </RevealOnScroll>
      </div>
    </section>
  );
}
