/* DEMO_CONTENT
 * This section contains sample marketing copy for demonstration.
 * Replace all text and claims with your own before publishing.
 * See DEMO_CONTENT.md for the complete replacement checklist.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { MotionDiv, MotionSection } from "@/lib/motion";
import { smoothStagger, heroSlideUp } from "@/lib/animations/smooth";
import { HeroCli } from "@/components/sections/hero-cli";
import { IntegrationLogos } from "@/components/sections/integration-logos";
import { useCssColorHex } from "@/hooks/tokens";
import { BRAND } from "@/lib/tokens";
// No static @/lib/gsap import here — GSAP suite is deferred via dynamic import
// inside the effect so it stays out of the initial landing chunk.

/* Canvas hero background: desktop only, loaded on demand */
const SignalRings = dynamic(() => import("@/components/ui/signal-rings"), {
  ssr: false,
});

export function HeroSection() {
  const [scrolled, setScrolled] = useState(false);
  const accent = useCssColorHex("--p-accent-500", BRAND.ember.accent);
  const accentHover = useCssColorHex("--p-accent-400", BRAND.ember.hover);

  // The rings run an animation loop, so they mount only where they are visible.
  // `isDesktop` is the only gate and uses the same 48rem breakpoint as the
  // mobile glow (`md:hidden`). It starts false to match the server render.
  const [isDesktop, setIsDesktop] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    // Match Tailwind's `md` breakpoint in the SAME unit the CSS uses (48rem,
    // not 768px). A px query diverges from the rem-based `md:` utilities when
    // the user's root font-size is enlarged (e.g. 20px root → md ≈ 960px),
    // which would let the rings mount while the mobile-glow fallback is
    // still showing. Feature-detect addEventListener: Safari < 14 only exposes
    // the deprecated addListener/removeListener pair.
    const mq = window.matchMedia("(min-width: 48rem)");
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    if (typeof mq.addEventListener === "function") {
      mq.addEventListener("change", onChange);
      return () => mq.removeEventListener("change", onChange);
    }
    const legacy = mq as MediaQueryList & {
      addListener?: (listener: () => void) => void;
      removeListener?: (listener: () => void) => void;
    };
    legacy.addListener?.(onChange);
    return () => legacy.removeListener?.(onChange);
  }, []);

  const heroHeadlineRef = useRef<HTMLHeadingElement>(null);
  const splitCleanupRef = useRef<{ revert: () => void } | undefined>(undefined);

  useEffect(() => {
    const el = heroHeadlineRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (window.innerWidth < 768 || window.matchMedia("(pointer: coarse)").matches) return;

    let cancelled = false;

    void import("@/lib/gsap").then(({ gsap, SplitText }) => {
      if (cancelled || !heroHeadlineRef.current) return;
      const split = SplitText.create(el, { type: "words,chars" });
      splitCleanupRef.current = split;
      gsap.set(el, { perspective: 600 });
      gsap.from(split.chars, { y: 40, rotateX: 0, stagger: 0.02, duration: 0.6, ease: "power2.out" });
    });

    return () => {
      cancelled = true;
      splitCleanupRef.current?.revert();
      splitCleanupRef.current = undefined;
    };
  }, []);

  return (
    <section className="relative flex min-h-[calc(100dvh-4rem)] flex-col overflow-hidden">
      {/* Hero background: CSS glow on mobile, canvas rings on desktop */}
      <div className="absolute inset-0 z-0" aria-hidden="true">
        {/* Mobile: layered OKLCH radial gradients — zero JS, no banding.
            All colour work lives in globals.css `.hero-mobile-glow-*`,
            driven by `--p-accent-500`. No inline hex here. */}
        <div className="absolute inset-0 md:hidden">
          <div className="hero-mobile-glow-base absolute inset-0 animate-pulse [animation-duration:6s]" />
          <div className="hero-mobile-glow-top absolute inset-0" />
        </div>
        {isDesktop && (
          <div className="h-full w-full">
            <SignalRings color={accent} packetColor={accentHover} />
          </div>
        )}
      </div>

      <MotionSection
        variants={smoothStagger}
        initial="hidden"
        animate="visible"
        className="relative z-[2] flex flex-1 flex-col items-center justify-center text-center mt-4 w-full"
      >
        {/* content area */}
        <div className="mx-auto w-full max-w-4xl px-4 pb-16 pt-16 sm:px-6 lg:px-8 lg:pb-20 lg:pt-20">
          <MotionDiv variants={heroSlideUp}>
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)]/60 px-3 py-1 backdrop-blur-sm">
              <span className="relative flex h-1.5 w-1.5">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[var(--status-success)] opacity-75" />
                <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[var(--status-success)]" />
              </span>
              <span className="text-xs text-[var(--text-secondary)]">All systems operational</span>
            </div>
          </MotionDiv>

          {/* GSAP SplitText char-by-char reveal — GSAP loaded via dynamic import
              inside useEffect so it is excluded from the initial landing chunk. */}
          <h1
            ref={heroHeadlineRef}
            className="mt-6 font-mono text-5xl font-bold tracking-tight text-[var(--text-primary)] sm:text-6xl lg:text-7xl [&>.char]:inline-block"
          >
            APIs that <br />
            <span className="text-[var(--brand-accent)]">developers</span> <br />
            love to use.
          </h1>

          <MotionDiv variants={heroSlideUp}>
            <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              Type-safe SDKs, retried webhooks, 18-region edge, wired in minutes, not weeks.
            </p>
          </MotionDiv>

          <MotionDiv variants={heroSlideUp} className="mt-12 w-full">
            <HeroCli />
          </MotionDiv>

          {/* Logo carousel - DEMO_CONTENT
              This strip ships with fictional partner marks (see
              `src/components/sections/integration-logos.tsx`). Replace with
              real partner logos only when you have rights to display them. */}
          <MotionDiv variants={heroSlideUp} style={{ marginTop: "clamp(2rem, 4vh, 5rem)" }}>
            <p className="mb-6 text-sm font-medium text-[var(--text-tertiary)] uppercase tracking-wider">Built for teams like</p>
            <IntegrationLogos />
          </MotionDiv>
        </div>
      </MotionSection>

      {/* Minimal scroll cue */}
      <div
        className={`relative z-[2] flex justify-center pb-8 transition-opacity duration-500 ${scrolled ? "opacity-0 pointer-events-none" : "opacity-100"}`}
      >
        <a
          href="#content"
          className="group flex h-14 w-8 items-end justify-center text-[var(--text-tertiary)] transition-colors hover:text-[var(--brand-accent)]"
          aria-label="Scroll to content"
        >
          <span className="h-12 w-px origin-top animate-pulse bg-gradient-to-b from-transparent via-current to-transparent transition-colors group-hover:text-[var(--brand-accent)]" />
        </a>
      </div>
    </section>
  );
}
