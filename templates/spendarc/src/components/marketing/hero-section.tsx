"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ShieldCheck, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSplitReveal, useParallaxLayers } from "@/lib/gsap-toolkit";

/* DEMO_CONTENT
 * TRUST badges below are neutral PRODUCT-CATEGORY labels, not security-
 * control claims. Replace with your real certifications (SOC 2, PCI DSS,
 * ISO 27001, etc.) ONLY when you actually hold the engagement letter /
 * audit report. Hardcoded certification claims on a template are AICPA
 * logo-use violations and FTC §5 misrepresentation. The previous
 * defaults said "AES-256 at rest" / "TLS 1.3 in transit" / "Audit
 * logging" — those ARE concrete security-control claims that imply the
 * developer's stack implements them, so they were swapped for category
 * labels that describe what the kit is FOR, not what it cryptographically
 * does. */
const TRUST = [
  "Treasury teams",
  "Finance operations",
  "Spend management",
];

export function HeroSection() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [videoPaused, setVideoPaused] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      videoRef.current?.pause();
      // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe one-time read
      setVideoPaused(true);
    }
  }, []);

  const headlineRef = useSplitReveal({
    type: "words",
    stagger: 0.06,
    duration: 0.5,
    fromY: 20,
    rotateX: 0,
    scrollTrigger: false,
  });

  const parallaxRef = useParallaxLayers({
    layers: [
      { selector: ".sa-parallax-far", speed: -0.15 },
      { selector: ".sa-parallax-near", speed: -0.05 },
    ],
  });

  return (
    <section
      ref={parallaxRef as React.RefObject<HTMLElement>}
      className="relative min-h-[100svh] overflow-hidden flex items-center"
    >
      {/* Video background — plays once, no loop */}
      <video
        ref={videoRef}
        autoPlay
        muted
        playsInline
        poster="/apple-touch-icon.png"
        className="sa-parallax-far absolute inset-0 h-full w-full object-cover object-[80%_center]"
        src="/card_hero.webm"
      />

      {/* Screen-reader accessible play/pause toggle for the background video */}
      <button
        type="button"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded focus:bg-card focus:px-3 focus:py-2 focus:text-sm focus:text-foreground"
        onClick={() => {
          if (!videoRef.current) return;
          if (videoPaused) {
            videoRef.current.play();
            setVideoPaused(false);
          } else {
            videoRef.current.pause();
            setVideoPaused(true);
          }
        }}
        aria-pressed={videoPaused}
      >
        {videoPaused ? "Play background video" : "Pause background video"}
      </button>

      {/* Gradient overlay — protects text legibility on the left */}
      <div
        aria-hidden
        className="sa-parallax-near absolute inset-0 bg-gradient-to-r from-background via-background/85 to-transparent"
      />
      {/* Bottom fade for section transition */}
      <div
        aria-hidden
        className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-background to-transparent"
      />

      {/* Content */}
      <div className="relative z-10 mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-12 lg:gap-16">
          {/* Left column — copy */}
          <div className="max-w-xl">
            {/* Eyebrow */}
            <div className="animate-fade-up mb-6 inline-flex items-center gap-2 rounded-full border border-border/50 bg-card/60 backdrop-blur-sm px-3 py-1.5">
              <span
                className="h-1.5 w-1.5 rounded-full"
                style={{ backgroundColor: "var(--credit)" }}
                aria-hidden
              />
              <span className="text-xs font-medium text-muted-foreground">
                Modern spend platform
              </span>
            </div>

            {/* Headline — useSplitReveal: controlled, decisive words */}
            <h1
              ref={headlineRef as React.RefObject<HTMLHeadingElement>}
              className="font-display font-bold leading-[1.04] tracking-tight text-4xl sm:text-5xl lg:text-6xl"
            >
              Every dollar. Every second. In control.
            </h1>

            {/* Lede */}
            <p
              className="animate-fade-up mt-7 max-w-lg text-lg leading-relaxed text-muted-foreground"
              style={{ animationDelay: "420ms" }}
            >
              Issue virtual cards, automate approval chains, and close the books
              in minutes, not days. One platform for the modern finance team.
            </p>

            {/* CTAs */}
            <div
              className="animate-fade-up mt-8 flex flex-wrap gap-3"
              style={{ animationDelay: "560ms" }}
            >
              <Link href="/register/">
                  <Button size="lg" className="group gap-2">
                    Start free trial
                    <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                  </Button>
                </Link>
              <Link href="/contact/">
                <Button variant="outline" size="lg">Book a demo</Button>
              </Link>
            </div>

            {/* Trust badges */}
            <div
              className="animate-fade-in mt-8 flex flex-wrap gap-2"
              style={{ animationDelay: "750ms" }}
            >
              {TRUST.map((b) => (
                <span
                  key={b}
                  className="flex items-center gap-1.5 rounded-full border border-border/50 bg-card/60 backdrop-blur-sm px-3 py-1.5 text-xs text-muted-foreground"
                >
                  <ShieldCheck className="h-3 w-3" style={{ color: "var(--credit)" }} />
                  {b}
                </span>
              ))}
            </div>
          </div>

          {/* Right column intentionally empty — the fullscreen video bg IS the hero visual */}
        </div>
      </div>
    </section>
  );
}
