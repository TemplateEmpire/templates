"use client";

import dynamic from "next/dynamic";

import { Skeleton } from "@/components/ui/skeleton";

/**
 * Below-fold marketing sections.
 *
 * Each section is loaded via `next/dynamic({ ssr: false })` so the heavy
 * runtime modules (BentoHero → GSAP + PulseLines canvas, HowItWorks
 * → motion, ClinicalInsights → GSAP, PricingSection / CtaBanner → motion)
 * are pulled out of the home-page initial chunk and arrive only on the
 * client. Each `dynamic()` carries a `loading:` Skeleton sized to the
 * real section so chunk arrival doesn't cause layout pop (CLS) and the
 * page is keyboard-reachable + crawlable from first paint.
 *
 * No interaction-gating, no `null`-return — the placeholders ship in the
 * SSR HTML and are swapped in place when each chunk resolves.
 */
const BentoHero = dynamic(
  () => import("@/components/sections/bento-hero").then((m) => ({ default: m.BentoHero })),
  {
    ssr: false,
    loading: () => (
      <Skeleton
        className="min-h-screen w-full"
      />
    ),
  },
);

const HowItWorks = dynamic(
  () => import("./how-it-works").then((m) => ({ default: m.HowItWorks })),
  {
    ssr: false,
    loading: () => (
      <Skeleton
        className="h-[720px] md:h-[640px] w-full"
      />
    ),
  },
);

const ClinicalInsights = dynamic(
  () => import("./clinical-insights").then((m) => ({ default: m.ClinicalInsights })),
  {
    ssr: false,
    loading: () => (
      <Skeleton
        className="h-[760px] md:h-[680px] w-full"
      />
    ),
  },
);

const DashboardTease = dynamic(
  () => import("./dashboard-tease").then((m) => ({ default: m.DashboardTease })),
  {
    ssr: false,
    loading: () => (
      <Skeleton
        className="h-[760px] md:h-[640px] w-full"
      />
    ),
  },
);

const TestimonialsSection = dynamic(
  () => import("./testimonials-section").then((m) => ({ default: m.TestimonialsSection })),
  {
    ssr: false,
    loading: () => (
      <Skeleton
        className="h-[820px] md:h-[760px] w-full"
      />
    ),
  },
);

const PricingSection = dynamic(
  () => import("./pricing-section").then((m) => ({ default: m.PricingSection })),
  {
    ssr: false,
    loading: () => (
      <Skeleton
        id="pricing"
        className="h-[920px] md:h-[760px] w-full"
      />
    ),
  },
);

const CtaBanner = dynamic(
  () => import("./cta-banner").then((m) => ({ default: m.CtaBanner })),
  {
    ssr: false,
    loading: () => (
      <Skeleton
        className="h-[320px] md:h-[360px] w-full"
      />
    ),
  },
);

export function BelowFoldSections() {
  return (
    <>
      <BentoHero />
      <HowItWorks />
      <ClinicalInsights />
      <DashboardTease />
      <TestimonialsSection />
      <PricingSection />
      <CtaBanner />
    </>
  );
}
