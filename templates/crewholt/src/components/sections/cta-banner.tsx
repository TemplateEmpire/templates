"use client";

import { useRef } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

export function CtaBanner() {
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      if (!sectionRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const orbs = gsap.utils.toArray<HTMLElement>(".cta-orb");
      orbs.forEach((orb, i) => {
        gsap.to(orb, {
          y: i % 2 === 0 ? -20 : 15,
          x: i % 2 === 0 ? 10 : -8,
          duration: 3 + i * 0.5,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        });
      });
    },
    { scope: sectionRef }
  );

  return (
    <section ref={sectionRef} className="cv-auto" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }} aria-labelledby="cta-heading">
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        {/* Adaptive scale-in entry. */}
        <RevealOnScroll
          variant="scale-in"
          className="relative overflow-hidden rounded-2xl px-8 py-16 text-center"
          style={{
            backgroundImage:
              "linear-gradient(135deg, var(--p-accent-600) 0%, var(--viz-violet) 100%)",
          }}
        >
          {/* Soft highlight orbs — now animated */}
          <div
            aria-hidden="true"
            className="cta-orb absolute -top-20 -right-20 h-64 w-64 rounded-full blur-3xl opacity-30"
            style={{ background: "var(--viz-indigo-light)" }}
          />
          <div
            aria-hidden="true"
            className="cta-orb absolute -bottom-16 -left-16 h-48 w-48 rounded-full blur-3xl opacity-20"
            style={{ background: "var(--viz-coral-bright)" }}
          />
          <div
            aria-hidden="true"
            className="cta-orb absolute top-1/3 left-1/4 h-32 w-32 rounded-full blur-3xl opacity-15"
            style={{ background: "var(--glow-accent-light)" }}
          />

          <div className="relative">
            <h2
              id="cta-heading"
              className="font-bold text-white"
              style={{ fontSize: "var(--step-4)" }}
            >
              Start your next new hire on Crewholt.
            </h2>
            <p
              className="mt-4 text-white/90 max-w-lg mx-auto"
              style={{ fontSize: "var(--step-0)" }}
            >
              Import your team from a spreadsheet, pick an onboarding checklist and invite your managers. No card needed.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                variant="default"
                size="lg"
                className="bg-white text-(--p-accent-600) hover:bg-white/90 glow-pulse"
                asChild
              >
                <Link href="/register/">
                  Start for free
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                variant="ghost"
                size="lg"
                className="text-white hover:bg-white/10 border border-white/20"
                asChild
              >
                <Link href="/contact/">Talk to our team</Link>
              </Button>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
