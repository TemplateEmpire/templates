"use client";

import Link from "next/link";
import { ArrowRight, Play } from "lucide-react";
import { Button } from "@/components/ui/button";

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

// Inline number formatter — avoids importing NumberTicker (which pulls in
// @gsap/react + gsap just to render a static span on mobile). Mirrors the
// shared formatNumber helper in @/components/ui/number-ticker.
function formatStat(n: number, decimals: number): string {
  if (decimals > 0) return n.toFixed(decimals);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString("en-US");
}

/* DEMO_CONTENT
 * REG_BADGES below are sample placeholders. Hardcoded CSRD / GHG
 * Protocol / ISO 14064 / SBTi compliance badges as primary chip pills
 * under the H1 read as "we are certified / aligned with these frameworks"
 * claims — Green Claims Code §4 breach if shipped without third-party
 * verification. Only display framework badges your platform genuinely
 * supports. */
const REG_BADGES = [
  "Scope 1\u20133 tracking",
  "CSRD reporting",
  "GHG Protocol methodology",
  "Supply chain mapping",
] as const;
// CUSTOMISE: Replace these demo stats with your own metrics before launch.
const STATS = [
  { value: 240, suffix: "K+", decimals: 0, label: "data points" },
  { value: 48,  suffix: "",  decimals: 0, label: "sites in one view" },
  { value: 14,  suffix: " days", decimals: 0, label: "to first report" },
] as const;
// CUSTOMISE: Replace with real customer names before launch
const TRUSTED = ["Boreal", "Helio Labs", "Gravity", "Kestrel Analytics", "Beacon HQ", "Pivot Labs"] as const;

/**
 * Motion-free mobile hero. No gsap, no motion JSX — so the h1 paints at FCP
 * and mobile LCP lands on actual hero text instead of waiting for the gsap/
 * Motion bundles to boot on Slow-4G.
 */
export function HeroSectionMobile() {
  return (
    <section className="relative overflow-hidden lg:min-h-screen flex flex-col pt-20 sm:pt-24 lg:pt-28 pb-6 sm:pb-8 lg:pb-12">
      <div className="relative mx-auto flex-1 flex flex-col justify-center w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-4xl mx-auto">
          <div className="flex flex-wrap justify-center gap-2 mb-4 sm:mb-6">
            {REG_BADGES.map((b) => (
              <span
                key={b}
                className="rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground shadow-sm"
              >
                {b}
              </span>
            ))}
          </div>

          <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl lg:text-5xl xl:text-6xl leading-[1.08]">
            Carbon accounting{" "}
            <span className="font-display italic text-primary">your board</span>{" "}
            will trust
          </h1>

          <p className="mt-4 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-2xl mx-auto">
            Ship audit-ready climate dashboards in days, not months. Scope 1–3
            tracking, CSRD reports, and supply chain mapping.
          </p>

          <div className="mt-6 flex flex-wrap justify-center gap-3">
            {IS_DEMO ? (
              <Button size="lg" asChild>
                <Link href="/dashboard/" prefetch={false} className="group inline-flex items-center gap-2">
                  <Play className="h-4 w-4" />
                  View Live Demo
                </Link>
              </Button>
            ) : (
              <Button size="lg" asChild>
                <Link href="/contact/" prefetch={false} className="group inline-flex items-center gap-2">
                  Book a demo
                </Link>
              </Button>
            )}
            <Button size="lg" variant="secondary" asChild>
              <Link href="/pricing/" prefetch={false} className="group inline-flex items-center gap-2">
                Get started free
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <div className="mt-6 sm:mt-8 grid grid-cols-3 gap-4 sm:gap-8 max-w-lg mx-auto">
            {STATS.map((s) => (
              <div key={s.label}>
                <p className="font-mono text-2xl sm:text-3xl font-bold text-foreground tabular-nums">
                  {formatStat(s.value, s.decimals)}{s.suffix}
                </p>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-6 sm:mt-8 lg:mt-10">
          <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-4 text-center">
            Trusted by sustainability teams at
          </p>
          <div className="flex flex-wrap justify-center gap-x-8 gap-y-3" aria-hidden="true">
            {TRUSTED.map((c) => (
              <span
                key={c}
                className="text-sm font-bold tracking-widest text-muted-foreground uppercase"
              >
                {c}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
