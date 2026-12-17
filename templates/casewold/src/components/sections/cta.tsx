/*
 * DEMO_CONTENT
 * CTA section — replace copy before publishing.
 *
 * Entry animation uses <RevealOnScroll>. `BorderGlow` retains a runtime gesture
 * (hover-driven conic gradient sweep) so it stays a Client Component; we mark
 * this section client only because `BorderGlow` does.
 */
"use client";

import Link from "next/link";
import { ArrowRight, Scale } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { BorderGlow } from "@/components/ui/border-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { SITE_CONFIG } from "@/lib/site-config";

export function Cta() {
  return (
    <section
      className="relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
      aria-labelledby="cta-heading"
    >
      <div className="mx-auto max-w-4xl">
        <RevealOnScroll variant="fade-up">
          <BorderGlow borderRadius="1.5rem" duration={4}>
            <div className="relative overflow-hidden rounded-3xl border border-(--brand-accent)/20 bg-(--bg-surface) px-8 py-14 text-center">
              {/* Inner glow */}
              <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
                <div className="hidden dark:block h-full w-full">
                  <AmbientGlow centre={[0.5, 0.5]} radius={[0.6, 0.5]} intensity={0.22} />
                </div>
                <div className="dark:hidden absolute inset-0 rounded-3xl bg-(--brand-accent)/5" />
              </div>

              {/* Logo mark */}
              <div
                className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl shadow-[0_0_32px_var(--brand-glow)]"
                style={{ background: "var(--brand-accent)" }}
                aria-hidden="true"
              >
                <Scale className="h-7 w-7 text-(--on-accent)" strokeWidth={2} />
              </div>

              <h2
                id="cta-heading"
                className="mb-4 font-display font-normal tracking-tight text-(--text-primary)"
                style={{ fontSize: "clamp(1.8rem, 3.5vw + 0.5rem, 3rem)" }}
              >
                Your firm runs on{" "}
                <span className="italic" style={{ color: "var(--brand-accent-text)" }}>
                  time and trust.
                </span>
                <br />
                Protect both.
              </h2>

              <p
                className="mx-auto mb-10 text-(--text-secondary) leading-relaxed"
                style={{ maxWidth: "40ch", fontSize: "clamp(0.95rem, 1.5vw + 0.4rem, 1.125rem)" }}
              >
                Use {SITE_CONFIG.name} to manage every matter, capture every
                minute, and close every case faster.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <Button size="lg" asChild>
                  <Link href="/register/">
                    Start your free trial
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button size="lg" variant="ghost" asChild>
                  <Link href="/contact/">Talk to sales</Link>
                </Button>
              </div>

              <p className="mt-6 text-xs text-(--text-tertiary)">
                {/* [CUSTOMISE: update trial length, credit-card policy, and cancellation terms] */}
                14-day free trial · No credit card · Cancel anytime
              </p>
            </div>
          </BorderGlow>
        </RevealOnScroll>
      </div>
    </section>
  );
}
