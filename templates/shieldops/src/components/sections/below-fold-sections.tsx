"use client";

import dynamic from "next/dynamic";

import { Skeleton } from "@/components/ui/skeleton";

/**
 * Below-fold marketing sections, code-split via `next/dynamic` with `ssr: false`
 * so the underlying modules (FeaturesGrid → GSAP, ThreatPreview → GSAP, etc.)
 * stay out of the home-page initial chunk. Chunks download on client hydration
 * — the layout fills in within a frame or two. Each section runs its own
 * GSAP ScrollTrigger-driven reveal once mounted.
 *
 * Each `dynamic` import declares a `loading` placeholder sized to roughly
 * match the section's rendered footprint. This reserves vertical space
 * per-section (keeping CLS < 0.1 on cold loads) without the previous
 * `min-h-[4000px]` magic-number wrapper — which was brittle (silent on
 * content/breakpoint changes) and hostile in no-JS / hydration-failure
 * scenarios (4000px of blank space hid the footer entirely).
 *
 * Mobile heights are larger than desktop because the marketing grids
 * stack to a single column under `md:`.
 */
const FeaturesGridSection = dynamic(
  () => import("./features-grid").then((m) => ({ default: m.FeaturesGridSection })),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[1100px] md:h-[680px] w-full rounded-none" />,
  },
);
const DashboardTeaseSection = dynamic(
  () => import("./dashboard-tease").then((m) => ({ default: m.DashboardTeaseSection })),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[900px] md:h-[720px] w-full rounded-none" />,
  },
);
const ThreatPreviewSection = dynamic(
  () => import("./threat-preview").then((m) => ({ default: m.ThreatPreviewSection })),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[880px] md:h-[640px] w-full rounded-none" />,
  },
);
const TestimonialsSection = dynamic(
  () => import("./testimonials").then((m) => ({ default: m.TestimonialsSection })),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[780px] md:h-[520px] w-full rounded-none" />,
  },
);
const ComplianceBadgesSection = dynamic(
  () => import("./compliance-badges").then((m) => ({ default: m.ComplianceBadgesSection })),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[520px] md:h-[320px] w-full rounded-none" />,
  },
);
const PricingTeaserSection = dynamic(
  () => import("./pricing-teaser").then((m) => ({ default: m.PricingTeaserSection })),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[1200px] md:h-[600px] w-full rounded-none" />,
  },
);
const CtaSection = dynamic(
  () => import("./cta-section").then((m) => ({ default: m.CtaSection })),
  {
    ssr: false,
    loading: () => <Skeleton className="h-[420px] md:h-[360px] w-full rounded-none" />,
  },
);

export function BelowFoldSections() {
  return (
    <>
      <FeaturesGridSection />
      <div className="border-t border-border" />
      <DashboardTeaseSection />
      <div className="border-t border-border" />
      <ThreatPreviewSection />
      <div className="border-t border-border" />
      <TestimonialsSection />
      <div className="border-t border-border" />
      <ComplianceBadgesSection />
      <div className="border-t border-border" />
      <PricingTeaserSection />
      <div className="border-t border-border" />
      <CtaSection />
    </>
  );
}
