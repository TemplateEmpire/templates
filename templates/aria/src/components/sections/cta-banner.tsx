/* DEMO_CONTENT */
/*
 * This section contains sample marketing copy for demonstration.
 * Replace all text and claims with your own before publishing.
 * See DEMO_CONTENT.md for the complete replacement checklist.
 */
"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG, formatActiveTeamsClaim } from "@/lib/site-config";

export function CtaBanner() {

  return (
    <section className="page-section relative overflow-hidden border-t border-(--border-primary) px-6" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      {/* Radial glow backdrop: static, confident */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 flex items-center justify-center"
        aria-hidden="true"
      >
        <div className="hidden dark:block h-full w-full">
          <AmbientGlow centre={[0.5, 0.5]} radius={0.55} intensity={0.20} />
        </div>
        <div className="dark:hidden h-[600px] w-[600px] rounded-full bg-(--brand-accent) opacity-[0.10] blur-[140px]" />
      </div>

      {/* Subtle grid */}
      <div
        className="section-grid-overlay pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto max-w-3xl text-center">
          <div className="flex flex-col items-center gap-6 rounded-2xl border border-(--glass-10) bg-(--bg-surface)/80 px-6 py-10 shadow-[0_0_60px_var(--brand-glow-subtle)] backdrop-blur-xl animate-enter sm:px-10 md:py-12">
            <p className="text-xs font-semibold uppercase tracking-widest text-[var(--text-secondary)]">
              Ready to ship faster?
            </p>

            <h2 className="font-display text-5xl font-normal tracking-tight md:text-6xl lg:text-7xl">
              <span className="inline">Your words,</span>{" "}
              <span
                className="bg-gradient-to-r from-(--brand-accent) via-(--brand-accent-text) to-(--brand-accent) bg-clip-text text-transparent"
                style={{ backgroundSize: "200% 100%", animation: "gradient-shift 6s linear infinite" }}
              >
                amplified.
              </span>
            </h2>

            <p className="max-w-xl text-lg text-muted-foreground">
              {`Join ${formatActiveTeamsClaim()} teams writing smarter with ${SITE_CONFIG.name}. Start your 14-day free trial, no credit card required.`}
            </p>

            <div className="mt-2 flex flex-col items-center gap-3 sm:flex-row">
              <Button asChild size="xl" variant="default" className="min-w-[180px] shadow-[0_0_30px_var(--brand-glow)]">
                <Link href="/register/" prefetch={false}>
                  Start for free
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="xl" variant="glass" className="min-w-[160px]">
                <Link href="/contact/" prefetch={false}>Book a demo</Link>
              </Button>
            </div>

            <p className="text-xs text-muted-foreground">
              14-day free trial · No credit card · Cancel anytime
            </p>
          </div>
      </div>
    </section>
  );
}
