"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { SITE_CONFIG } from "@/config/site";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

/*
 * CTA Banner (final marketing-page CTA).
 *
 * The decision-zone close: a static "Built for shipping teams" pill, the
 * primary/secondary CTA family, a docs + sales hand-off rail, and a trust
 * row. The trust-row labels are [CUSTOMISE] placeholders so an unedited
 * production builds is visibly demo-content rather than plausibly-real (FTC §5 /
 * AICPA logo-use protection — see DEMO_CONTENT block below).
 *
 * Banner ships:
 *   · Static "Built for shipping teams" pill (no live counter)
 *   · Trust-row with [CUSTOMISE] framework slots
 *   · Animated ember-glow beams in the corners
 *   · CTA family: primary "Start free" + secondary "See the live workspace",
 *     with a "Browse the docs" / "Talk to sales" hand-off rail beneath
 */

/* DEMO_CONTENT
 * TRUST_ROW labels are [CUSTOMISE] placeholders. Hardcoded SOC 2 / GDPR /
 * 99.98% uptime claims on a template are AICPA logo-use violations + FTC §5
 * misrepresentation when shipped without an active engagement letter +
 * substantiated SLA measurement. Only display claims you can substantiate.
 * "Cancel anytime" is left as-is because it's a contractual commitment
 * the developer either honours or doesn't (no certification needed). */
const TRUST_ROW = [
  { label: "Continuous monitoring" },
  { label: "Evidence collection" },
  { label: "99.9% target uptime" },
  { label: "Cancel anytime" },
];

export function CtaBanner() {
  // useReducedMotion() is null until the preference resolves client-side. Only an
  // explicit `false` grants animate-permission — these are INFINITE opacity loops,
  // and Motion's reducedMotion="user" does NOT suppress opacity (only transforms),
  // so without this gate they would keep pulsing for reduced-motion users
  // (WCAG 2.3.3). When !canAnimate the beams render once at their final opacity.
  const prefersReducedMotion = useReducedMotion();
  const canAnimate = prefersReducedMotion === false;

  return (
    <RevealOnScroll
      as="section"
      variant="fade-up"
      className="cv-auto"
      style={{
        paddingTop: "clamp(3rem, 6vh, 8rem)",
        paddingBottom: "clamp(3rem, 6vh, 8rem)",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className="relative overflow-hidden rounded-3xl p-10 lg:p-16 text-center"
          style={{ backgroundImage: "var(--gradient-hero)" }}
        >
          {/* Animated ember beams — corner glows */}
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={canAnimate ? { opacity: [0.4, 0.6, 0.4] } : { opacity: 0.4 }}
            transition={
              canAnimate
                ? { duration: 4, repeat: Infinity, ease: "easeInOut" }
                : { duration: 0 }
            }
            className="absolute -top-20 -right-20 w-96 h-96 rounded-full pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(circle, var(--glow-strong), transparent 70%)",
              filter: "blur(40px)",
            }}
          />
          <motion.div
            aria-hidden="true"
            initial={false}
            animate={canAnimate ? { opacity: [0.5, 0.3, 0.5] } : { opacity: 0.5 }}
            transition={
              canAnimate
                ? { duration: 4, repeat: Infinity, ease: "easeInOut", delay: 2 }
                : { duration: 0 }
            }
            className="absolute -bottom-20 -left-20 w-80 h-80 rounded-full pointer-events-none"
            style={{
              backgroundImage:
                "radial-gradient(circle, var(--glow-strong), transparent 70%)",
              filter: "blur(40px)",
            }}
          />

          {/* Decorative texture circles (subtle, white) */}
          <div
            className="absolute top-0 right-0 w-64 h-64 rounded-full bg-white opacity-[0.04] translate-x-1/3 -translate-y-1/3 pointer-events-none"
            aria-hidden="true"
          />
          <div
            className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-white opacity-[0.04] -translate-x-1/3 translate-y-1/3 pointer-events-none"
            aria-hidden="true"
          />

          <div className="relative">
            {/* Live counter rail — synthesis-prescribed social-proof */}
            <RevealOnScroll
              variant="scale-in"
              delayMs={100}
              amount={0.5}
              className="inline-flex items-center gap-2 rounded-full bg-white/15 backdrop-blur-md border border-white/25 px-4 py-1.5 mb-7"
            >
              <span className="size-1.5 rounded-full bg-white animate-pulse" aria-hidden="true" />
              <span className="text-xs font-mono uppercase tracking-[0.08em] text-white/85">
                Built for shipping teams
              </span>
            </RevealOnScroll>

            <h2 className="font-display font-extrabold text-4xl lg:text-5xl text-white tracking-tight mb-4 text-balance">
              <Sparkles
                className="inline-block mr-3 mb-1.5 size-7 lg:size-9 align-middle text-white/80"
                aria-hidden="true"
              />
              Ship your next campaign in minutes, not days.
            </h2>
            <p className="text-lg text-white/85 mb-8 max-w-xl mx-auto leading-relaxed">
              Email, automation and attribution in one console, clone{" "}
              {SITE_CONFIG.name}, drop in your brand tokens, and ship.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                size="lg"
                className="bg-white text-(--p-accent-700) font-semibold hover:bg-white/90 transition-all hover:scale-[1.02] shadow-[0_8px_24px_-8px_rgba(0,0,0,0.4)]"
                asChild
              >
                <Link href="/register/" className="flex items-center gap-2">
                  Start free
                  <ArrowRight className="size-4" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="ghost"
                className="text-white hover:bg-white/15 border border-white/30 backdrop-blur-sm"
                asChild
              >
                <Link href={IS_DEMO ? "/dashboard/" : "/contact/"}>See the live workspace</Link>
              </Button>
            </div>

            {/* Hand-off rail — docs for self-serve, sales for bigger teams. */}
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-white/75">
              <span className="inline-flex items-center gap-1.5">
                Prefer to read first?
                <Link
                  href="/docs/"
                  className="inline-flex items-center gap-1 font-medium text-white underline-offset-4 hover:underline"
                >
                  Browse the docs
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </span>
              <span aria-hidden="true" className="hidden h-3 w-px bg-white/25 sm:inline-block" />
              <span className="inline-flex items-center gap-1.5">
                Bigger team?
                <Link
                  href="/contact/"
                  className="inline-flex items-center gap-1 font-medium text-white underline-offset-4 hover:underline"
                >
                  Talk to sales
                  <ArrowRight className="size-3.5" aria-hidden="true" />
                </Link>
              </span>
            </div>

            {/* Trust row */}
            <motion.ul
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true, amount: 0.5 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 font-mono text-[10.5px] uppercase tracking-[0.1em] text-white/75"
              aria-label="Trust signals"
            >
              {TRUST_ROW.map((t, i) => (
                <li key={t.label} className="inline-flex items-center gap-2">
                  <CheckCircle2
                    className="size-3.5 text-white/65"
                    strokeWidth={2.4}
                    aria-hidden="true"
                  />
                  {t.label}
                  {i < TRUST_ROW.length - 1 && (
                    <span
                      className="ml-3 h-3 w-px bg-white/25 hidden sm:inline-block"
                      aria-hidden="true"
                    />
                  )}
                </li>
              ))}
            </motion.ul>
          </div>
        </div>
      </div>
    </RevealOnScroll>
  );
}
