/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This shared wrapper renders the `stats`, `features`, and `useCases`
 * passed in from each of the five product/* routes. All five callers
 * ship illustrative placeholder metrics — replace them at the caller
 * before publishing. This wrapper itself is structural, not demo data.
 *
 * Server Component — was previously "use client" only because of
 * `MotionDiv` / `MotionSection` imports. Entry animations are now
 * CSS-first (see `.animate-fade-up` in globals.css) so this wrapper
 * renders entirely on the server and ships zero JS for those reveals.
 * ─────────────────────────────────────────────────────────────── */
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { SITE_CONFIG } from "@/config/site";
import { CheckCircle2, ArrowRight } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

interface FeatureItem { title: string; desc: string }
interface StatItem    { value: string; label: string }

interface ProductPageProps {
  badge:       string;
  badgeColor:  string;
  icon:        ReactNode;
  headline:    string;
  subheadline: string;
  stats:       StatItem[];
  features:    FeatureItem[];
  useCases:    string[];
  ctaText:     string;
}

export function ProductPage({
  badge, badgeColor, icon, headline, subheadline,
  stats, features, useCases, ctaText,
}: ProductPageProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <SiteHeader />

      <main id="main-content">
      {/* Hero — entry animation: CSS-first .animate-fade-up. */}
      <section className="animate-fade-up mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-20 pb-16">
        <div className="max-w-3xl text-center lg:text-left mx-auto lg:mx-0">
          <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-semibold mb-6 border ${badgeColor}`}>
            {icon}
            {badge}
          </span>
          <h1 className="text-3xl sm:text-5xl font-bold leading-tight text-foreground mb-5">
            {headline}
          </h1>
          <p className="text-base sm:text-lg text-muted-foreground mb-8 max-w-2xl mx-auto lg:mx-0">
            {subheadline}
          </p>
          <div className="flex flex-wrap justify-center lg:justify-start gap-3">
            <Link href="/register/"
              className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand-accent)] px-5 py-2.5 text-sm font-medium text-[var(--brand-accent-foreground)] transition-colors hover:bg-[var(--brand-accent-hover)]"
            >
              {ctaText} <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/docs/"
              className="inline-flex items-center gap-2 rounded-lg border border-border px-5 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >
              View Docs
            </Link>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {stats.map((s, i) => (
              /* Entry animation: CSS-first .animate-fade-up with stagger. */
              <div
                key={s.label}
                style={{ animationDelay: `${i * 70}ms` }}
                className="animate-fade-up text-center"
              >
                <div className="text-3xl font-bold text-foreground mb-1">{s.value}</div>
                <div className="text-sm text-muted-foreground">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-2xl font-bold text-foreground mb-10 text-center lg:text-left">Key Capabilities</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            /* Entry animation: CSS-first .animate-fade-up with stagger. */
            <div
              key={f.title}
              style={{ animationDelay: `${i * 60}ms` }}
              className="animate-fade-up rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/30"
            >
              <div className="text-sm font-semibold text-foreground mb-2">{f.title}</div>
              <div className="text-sm text-muted-foreground leading-relaxed">{f.desc}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Use cases */}
      <section className="border-t border-border bg-card">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl font-bold text-foreground mb-8 text-center lg:text-left">Supported Use Cases</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {useCases.map((uc) => (
              <div key={uc} className="flex items-center gap-3 text-sm text-muted-foreground">
                <CheckCircle2 className="h-4 w-4 text-safe shrink-0" />
                {uc}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h2 className="text-2xl font-bold text-foreground mb-4">Ready to get started?</h2>
        <p className="text-muted-foreground mb-8 max-w-md mx-auto">
          Talk to our security team to see how {SITE_CONFIG.name} fits your environment.
        </p>
        <Link href="/register/"
          className="inline-flex items-center gap-2 rounded-lg bg-[var(--brand-accent)] px-6 py-3 text-sm font-medium text-[var(--brand-accent-foreground)] transition-colors hover:bg-[var(--brand-accent-hover)]"
        >
          Book a Demo <ArrowRight className="h-4 w-4" />
        </Link>
      </section>
      </main>

      <SiteFooter />
    </div>
  );
}
