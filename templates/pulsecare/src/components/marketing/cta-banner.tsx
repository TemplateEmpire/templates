"use client";

/* "use client" remains because AmbientGlow below renders a WebGL canvas in
   dark mode (Client-Component-only API). Entry animations now use
   <RevealOnScroll>: desktop gets Motion `whileInView`, mobile keeps the CSS
   `animate-fade-up` utility so Lighthouse mobile Perf is unaffected. */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { TextSheen } from "@/components/ui/text-sheen";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { SITE_CONFIG } from "@/config/site";

export function CtaBanner() {
  return (
    <section
      className="section-offscreen relative overflow-hidden"
      aria-labelledby="cta-heading"
    >
      {/* Teal gradient background */}
      <div className="absolute inset-0 bg-primary dark:bg-gradient-to-br dark:from-primary dark:via-accent dark:to-secondary" />

      {/* Radial vignette to keep text readable */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 60% 70% at 50% 50%, transparent 30%, var(--glow-deep) 100%)",
        }}
        aria-hidden="true"
      />

      {/* Decorative blobs — WebGL dark, CSS light */}
      <div className="hidden dark:block h-full">
        <AmbientGlow
          color={[0.30, 0.80, 0.78]}
          centre={[0.85, 0.15]}
          radius={[0.5, 0.6]}
          intensity={0.10}
          bg={[0.02, 0.10, 0.10]}
        />
        <AmbientGlow
          color={[0.15, 0.65, 0.60]}
          centre={[0.12, 0.85]}
          radius={[0.4, 0.5]}
          intensity={0.14}
          bg={[0.02, 0.10, 0.10]}
        />
      </div>
      <div className="dark:hidden pointer-events-none absolute -top-32 -right-32 h-96 w-96 rounded-full bg-white/5 blur-3xl" aria-hidden="true" />
      <div className="dark:hidden pointer-events-none absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-primary/20 blur-3xl" aria-hidden="true" />

      <div className="relative mx-auto max-w-4xl px-4 sm:px-6 lg:px-8" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
        <RevealOnScroll variant="fade-up" className="text-center">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-white dark:text-primary">
            Get started today
          </p>

          <h2
            id="cta-heading"
            className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl"
            style={{ fontFamily: "var(--font-display, var(--font-sans))" }}
          >
            <TextSheen text="Ready to modernize your practice?" />
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-lg text-white dark:text-primary">
            Join 2,400+ care teams. 14-day free trial, no credit card required.
          </p>
          {(SITE_CONFIG.compliance.hipaaEnabled || SITE_CONFIG.compliance.soc2Enabled) && (
            <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
              {SITE_CONFIG.compliance.hipaaEnabled && (
                <span className="inline-flex items-center rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-medium text-white">
                  HIPAA-compliant
                </span>
              )}
              {SITE_CONFIG.compliance.soc2Enabled && (
                <span className="inline-flex items-center rounded-full border border-white/30 bg-white/10 px-3 py-1 text-xs font-medium text-white">
                  SOC 2 certified
                </span>
              )}
            </div>
          )}

          <RevealOnScroll
            variant="fade-up"
            delayMs={150}
            className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row"
          >
            <Link
              href="/register/"
              className="group inline-flex h-12 min-w-[160px] items-center justify-center gap-2 rounded-[var(--radius)] bg-white px-8 text-sm font-semibold text-primary shadow-sm transition-colors hover:bg-white/90 dark:text-(--bg-deep) focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              Start free trial
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
            </Link>
            <Link
              href="/contact/"
              className="inline-flex h-12 min-w-[160px] items-center justify-center rounded-[var(--radius)] border-2 border-white/60 px-8 text-sm font-semibold text-white transition-colors hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white focus-visible:outline-offset-2"
            >
              Talk to sales
            </Link>
          </RevealOnScroll>

          {/* Trust line */}
          <p className="mt-8 text-sm text-white dark:text-primary">
            No credit card required · Cancel anytime{SITE_CONFIG.compliance.hipaaEnabled ? " · HIPAA BAA included" : ""}
          </p>
        </RevealOnScroll>
      </div>
    </section>
  );
}
