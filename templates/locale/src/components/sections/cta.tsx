/* DEMO_CONTENT
 * CTA — sunset-gradient framing, postcard cluster overlap.
 *
 * Replaces the BorderGlow + neutral-card pattern from the kit's earlier
 * draft with a sunset-gradient back-plate, an editorial italic
 * headline, and three small floating postcard elements that suggest the
 * kit's three core moments (list / sync / welcome) without spelling
 * them out. Pure presentational; reuses the existing AmbientGlow.
 *
 * Server Component — renders static markup only; the scroll-triggered
 * entrance animation is isolated inside <RevealOnScroll> (the only client
 * boundary in this subtree), so this file does NOT need `"use client"`.
 */
import Link from "next/link";
import { ArrowRight, Home, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { Stamp } from "@/components/ui/stamp";
import { SITE_CONFIG } from "@/lib/site-config";

export function Cta() {
  return (
    <section
      className="section-offscreen relative px-6"
      style={{ paddingTop: "clamp(4rem, 8vh, 8rem)", paddingBottom: "clamp(4rem, 8vh, 8rem)" }}
      aria-labelledby="cta-heading"
    >
      <div className="mx-auto max-w-4xl">
        <RevealOnScroll variant="fade-up">
          <div className="relative overflow-hidden rounded-3xl border border-[var(--brand-accent)]/25 bg-postcard-sunset px-8 py-16 text-center shadow-[0_20px_60px_-12px_var(--brand-glow)]">
            {/* Inner darkening for legibility — DARK-MODE ONLY.
                In light mode the postcard-sunset gradient already reads
                against the parity-flipped dark text (text-white → ink in
                html.light), and applying this overlay would dim the
                surface enough that text-white/75 trial-terms drops below
                AA. Gating on `dark:` keeps both modes legible. */}
            <div
              className="hidden dark:block absolute inset-0"
              style={{
                backgroundImage: "linear-gradient(to bottom, transparent 0%, var(--scrim-overlay-mid) 100%)",
              }}
              aria-hidden="true"
            />

            {/* Inner ambient glow — dark mode only */}
            <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
              <div className="hidden dark:block h-full w-full">
                <AmbientGlow centre={[0.5, 0.4]} radius={[0.6, 0.5]} intensity={0.18} />
              </div>
            </div>

            {/* Floating decorative stamps — corners */}
            <div className="pointer-events-none absolute top-6 left-6 hidden md:block" aria-hidden="true">
              <Stamp label="Tonight" sub="73%" variant="circle" tone="accent" rotation={-9} />
            </div>
            <div className="pointer-events-none absolute top-6 right-6 hidden md:block" aria-hidden="true">
              <Stamp label="14 days" sub="FREE TRIAL" variant="rect" tone="success" rotation={5} />
            </div>

            {/* Logo mark */}
            <div className="relative z-10">
              <div
                className="mx-auto mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-white shadow-[0_8px_24px_rgba(0,0,0,0.3)]"
                aria-hidden="true"
              >
                <Home
                  className="h-7 w-7"
                  style={{ color: "var(--brand-accent-text)" }}
                  strokeWidth={2}
                />
              </div>

              <h2
                id="cta-heading"
                className="mb-4 font-display font-normal tracking-tight text-white"
                style={{
                  fontSize: "clamp(1.8rem, 3.5vw + 0.5rem, 3rem)",
                  fontFeatureSettings: "'liga' 1, 'dlig' 1",
                }}
              >
                Every guest. Every channel.{" "}
                <span className="italic">One workspace.</span>
              </h2>

              <p
                className="mx-auto mb-10 leading-relaxed text-white/90"
                style={{ maxWidth: "44ch", fontSize: "clamp(0.95rem, 1.5vw + 0.4rem, 1.125rem)" }}
              >
                {/* [DEMO_CONTENT: "50,000+ properties" is illustrative — replace with verified figure or remove] */}
                Join 50,000+ properties using {SITE_CONFIG.name} to manage every booking, sync every
                channel, and turn every stay into a five-star review.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-3">
                <Button size="lg" asChild>
                  <Link href="/register/">
                    <Sparkles className="mr-2 h-4 w-4" aria-hidden="true" />
                    Start your free trial
                    <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/40 bg-white/10 text-white hover:bg-white/20 hover:border-white/60"
                  asChild
                >
                  <Link href="/contact/">Talk to sales</Link>
                </Button>
              </div>

              <p className="mt-6 text-xs text-white">
                {/* [CUSTOMISE: update trial length, credit-card policy, and cancellation terms] */}
                14-day free trial · No credit card · Cancel anytime
              </p>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
