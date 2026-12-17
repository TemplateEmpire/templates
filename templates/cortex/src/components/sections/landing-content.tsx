"use client";

import { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SiteShell } from "@/components/layout/site-shell";
import { Hero } from "@/components/sections/hero";
import { Features } from "@/components/sections/features";
import { HowItWorks } from "@/components/sections/how-it-works";
import { AgentOrchestratorLive } from "@/components/sections/agent-orchestrator-live";
import { Stats } from "@/components/sections/stats";
import { Testimonials } from "@/components/sections/testimonials";
import { IntegrationLogos } from "@/components/sections/integration-logos";
import { PricingTeaser } from "@/components/sections/pricing-teaser";
import { CtaBanner } from "@/components/sections/cta-banner";

gsap.registerPlugin(ScrollTrigger);

/**
 * Scroll-stacking: Hero pins in place while the rest of the page
 * scrolls up and over it, creating a reveal/parallax-stack effect.
 */
export function LandingContent() {
  const heroRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const mm = gsap.matchMedia();

    mm.add("(min-width: 768px)", () => {
      const hero = heroRef.current;
      const content = contentRef.current;
      if (!hero || !content) return;

      /* CLS-safe pin: a ScrollTrigger `pin` inserts a `.pin-spacer` wrapper
         post-hydration (inside this useEffect), which shifted every
         below-fold section down by ~a viewport height on desktop — 15
         cumulative shifts, CLS 1.94 (desktop-only; mobile skips this mm
         branch, hence its clean 0.037). CSS `position: sticky` keeps the
         hero in normal flow with no inserted spacer, so there is no layout
         shift; the opaque `z-10` content still scrolls up and over the stuck
         hero for the identical reveal-stack effect. */
      hero.style.position = "sticky";
      hero.style.top = "0";

      /* Fade + scale hero as content covers it (transform/opacity only — no
         layout impact) */
      gsap.to(hero, {
        opacity: 0,
        scale: 0.95,
        scrollTrigger: {
          trigger: content,
          start: "top bottom",
          end: "top 20%",
          scrub: 0.4,
        },
      });

      return () => {
        hero.style.position = "";
        hero.style.top = "";
      };
    });

    return () => mm.revert();
  }, []);

  return (
    <SiteShell>
      <div ref={heroRef}>
        <Hero />
      </div>
      <div ref={contentRef} className="relative z-10 bg-(--bg-deep)">
        <Features />
        <HowItWorks />
        <AgentOrchestratorLive />
        <Stats />
        <Testimonials />
        <IntegrationLogos />
        <PricingTeaser />
        <CtaBanner />
      </div>
    </SiteShell>
  );
}
