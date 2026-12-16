"use client";

/* DEMO_CONTENT — Placeholder trust-bar logos, stats, and badges live in
   hero-section-mobile.tsx and hero-section-desktop.tsx. Replace there. */

import dynamic from "next/dynamic";
import { useIsMobile } from "@/lib/use-is-mobile";
import { HeroSectionMobile } from "./hero-section-mobile";

/**
 * Picks the right hero variant at runtime. The mobile variant is statically
 * imported (SSR-safe, motion-free) so it paints at FCP. The desktop variant
 * is dynamic-imported and client-only — that keeps Motion, GSAP, and the
 * ambient-glow WebGL out of the mobile shared chunk entirely (~300 KB
 * saving on 4G simulated mobile audits). A desktop user sees a brief moment
 * of the mobile hero during chunk load; both variants wrap in
 * `min-h-screen` so CLS stays at 0 during the swap.
 */
const HeroSectionDesktop = dynamic(
  () => import("./hero-section-desktop").then((m) => ({ default: m.HeroSectionDesktop })),
  { ssr: false, loading: () => <HeroSectionMobile /> },
);

export function HeroSection() {
  const isMobile = useIsMobile();
  return isMobile ? <HeroSectionMobile /> : <HeroSectionDesktop />;
}
