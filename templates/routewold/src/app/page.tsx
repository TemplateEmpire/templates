import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Hero } from "@/components/sections/hero";
import { Integrations } from "@/components/sections/integrations";
import { Features } from "@/components/sections/features";
import { StatsStrip } from "@/components/sections/stats-strip";
import { LiveFleetMap } from "@/components/sections/live-fleet-map";
import { HowItWorks } from "@/components/sections/how-it-works";
import { SocialProof } from "@/components/sections/social-proof";
import { PricingPreview } from "@/components/sections/pricing-preview";
import { Faq } from "@/components/sections/faq";
import { CtaBanner } from "@/components/sections/cta-banner";
import { SITE } from "@/lib/site";

// Marketing home. Hero → Marquee → FeatureGrid → StatsStrip → HowItWorks →
// Testimonials → PricingPreview → FAQ → Final CTA. page.tsx composes sections
// only; each section <150 lines.
export const metadata: Metadata = {
  title: `${SITE.name} | Fleet Management & Logistics Platform`,
  description: SITE.description,
};

export default function HomePage() {
  return (
    <SiteShell>
      <Hero />
      <Integrations />
      <Features />
      <StatsStrip />
      <LiveFleetMap />
      <HowItWorks />
      <SocialProof />
      <PricingPreview />
      <Faq />
      <CtaBanner />
    </SiteShell>
  );
}
