/* DEMO_CONTENT
 * CTA section for Tendholt — Service Business CRM.
 * Replace copy with your own before publishing.
 * See CUSTOMIZATION.md and DEMO_CONTENT.md for guidance.
 */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { SITE_CONFIG } from "@/lib/site-config";
import { BRAND } from "@/lib/tokens";

export function Cta() {
  return (
    <section
      className="page-section relative overflow-hidden px-6"
      style={{ paddingTop: "clamp(5rem, 10vh, 10rem)", paddingBottom: "clamp(5rem, 10vh, 10rem)" }}
      aria-labelledby="cta-heading"
    >
      {/* Glow */}
      <div
        className="pointer-events-none absolute inset-0 -z-10 hidden dark:block"
        aria-hidden="true"
      >
        <AmbientGlow color={BRAND.glow.glowColor} bg={BRAND.glow.glowBg} centre={[0.5, 0.55]} radius={[0.75, 0.55]} intensity={0.38} />
      </div>

      {/* Light mode tint */}
      <div
        className="dark:hidden pointer-events-none absolute inset-0 -z-10"
        aria-hidden="true"
        style={{
          backgroundImage:
            "radial-gradient(ellipse 80% 60% at 50% 50%, var(--brand-glow-soft) 0%, transparent 70%)",
        }}
      />

      <div className="mx-auto max-w-3xl text-center">
        <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
          Ready to simplify your business?
        </p>
        <h2
          id="cta-heading"
          className="mb-5 font-display text-4xl font-semibold leading-tight tracking-tight text-(--text-primary) md:text-5xl lg:text-6xl"
        >
          Start running{" "}
          <span className="hero-accent">{SITE_CONFIG.name}</span>.{" "}
          Beautifully.
        </h2>
        <p className="mb-10 text-lg text-(--text-secondary)">
          Bookings, clients and payments in one place. 14-day
          free trial, no card required.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4">
          <Link
            href="/register/"
            className="inline-flex h-12 items-center gap-2 rounded-xl bg-(--brand-accent) px-8 text-base font-semibold text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
          >
            Start free trial
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          </Link>
          <Link
            href="/pricing/"
            className="inline-flex h-12 items-center rounded-xl border border-tint/12 px-8 text-base font-semibold text-(--text-primary) transition-colors hover:border-tint/25 hover:bg-tint/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
          >
            View pricing
          </Link>
        </div>

        <p className="mt-6 text-sm text-(--text-tertiary)">
          No setup fees · Cancel any time
        </p>
      </div>
    </section>
  );
}
