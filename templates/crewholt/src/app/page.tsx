import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Hero } from "@/components/sections/hero";
import { Features } from "@/components/sections/features";
import { TeamPulse } from "@/components/sections/team-pulse";
import { SocialProof } from "@/components/sections/social-proof";
import { PricingTeaser } from "@/components/sections/pricing-teaser";
import { CtaBanner } from "@/components/sections/cta-banner";

export const metadata: Metadata = {
  title: "Crewholt: the people platform built for growth",
  description:
    "Hire, onboard, and grow your team in one place. Crewholt gives HR teams and managers the clarity they need to build exceptional cultures.",
};

export default function HomePage() {
  return (
    <SiteShell>
      <Hero />
      <Features />
      <TeamPulse />
      <SocialProof />
      <PricingTeaser />
      <CtaBanner />
    </SiteShell>
  );
}
