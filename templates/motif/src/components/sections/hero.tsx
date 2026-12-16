"use client";

/*
 * Motif — Homepage hero
 *
 * Research v2 §2.1 pattern: full-viewport statement at max type scale.
 * No subheadline. Single CTA. Stark typographic composition instead of
 * hero image. Total above-fold word count: <20.
 *
 * Ref: docs/07_research/vertical-research/ui15-motif-decisions.md §1
 *
 * Animation strategy:
 *   - Eyebrow + CTA wrappers use CSS keyframes (`animate-fade-up`) — zero
 *     Motion JS for declarative entry transitions. Stagger handled via
 *     `style={{ animationDelay }}`. CTA delay (~500ms) aligns with the
 *     SplitText headline completion to avoid a focusable-but-invisible
 *     window for keyboard users.
 *   - Headline retains the GSAP `useSplitReveal` (character-level reveal
 *     with rotateX — not expressible via the simple `animate-*` utilities).
 *   - `<Magnetic>` keeps its runtime cursor-tracking spring (motion/react
 *     useMotionValue + useSpring), so it remains a Client Component.
 *
 * Note: `"use client"` is still required because `useSplitReveal` uses
 * GSAP refs and `<Magnetic>` is a Client Component.
 */

import { useRef } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Magnetic } from "@/components/ui/magnetic";
import { useSplitReveal } from "@/lib/gsap-toolkit";
import { TurningTiles } from "@/components/ui/turning-tiles";

export function Hero() {
  const containerRef = useRef<HTMLDivElement>(null);

  // Character-level SplitText reveal, stagger 0.01–0.02s.
  // Duration kept short so LCP stabilises quickly. The hero headline is the
  // LCP candidate on mobile; long staggers delayed it to ~3.5s.
  const headlineRef = useSplitReveal({
    type: "chars",
    stagger: 0.006,
    duration: 0.35,
    fromY: 20,
    rotateX: 6,
  });

  return (
    <section
      ref={containerRef}
      className="relative min-h-dvh flex flex-col justify-center pt-24 pb-20 overflow-hidden"
      aria-label="Hero"
    >
      {/* Background grid texture */}
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{
          backgroundImage: `radial-gradient(var(--hero-grid-dot) 1px, transparent 1px)`,
          backgroundSize: "32px 32px",
        }}
      />

      {/* Single lime accent moment — the "visual aggression" per research */}
      <div
        className="pointer-events-none absolute -top-32 left-1/4 w-[600px] h-[600px] rounded-full blur-[120px]"
        aria-hidden="true"
        style={{ background: "var(--accent-glow)" }}
      />

      <TurningTiles className="absolute inset-0 text-[var(--brand-accent)] opacity-15" />

      <div className="relative mx-auto max-w-7xl px-5 md:px-8 w-full text-center md:text-left">
        {/* Eyebrow label */}
        <div className="animate-fade-up mb-10 inline-flex items-center gap-2">
          <span
            className="h-1.5 w-6 rounded-full"
            style={{ backgroundColor: "var(--accent)" }}
          />
          <span
            className="text-[var(--text-tertiary)] text-[length:var(--fs-xs)] uppercase"
            style={{ letterSpacing: "var(--tracking-label)" }}
          >
            A digital practice
          </span>
        </div>

        {/* Main headline: single statement, 11–13vw, -0.03em tracking */}
        <h1
          ref={headlineRef as React.RefObject<HTMLHeadingElement>}
          className="mb-12 max-w-full md:max-w-[18ch] mx-auto md:mx-0"
          style={{
            fontSize: "var(--fs-5xl)",
            lineHeight: 0.95,
            letterSpacing: "var(--tracking-display)",
            fontFamily: "var(--font-display)",
            fontWeight: 600,
            color: "var(--text-primary)",
          }}
        >
          Design that earns{" "}
          <span
            style={{
              color: "var(--accent)",
            }}
          >
            trust.
          </span>
        </h1>

        {/* Single CTA: one action only.
            Delay aligned to SplitText completion (~480ms: 24 chars × 6ms
            stagger + 350ms duration). Previous 1000ms delay left the
            focusable <Link> invisible-but-tabbable for a full second — a
            keyboard-navigation regression flagged in review. */}
        <div className="animate-fade-up" style={{ animationDelay: "500ms" }}>
          <Magnetic strength={0.3} radius={140}>
            <Button asChild size="lg">
              <Link href="/contact/">
                Start a project
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </Button>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
