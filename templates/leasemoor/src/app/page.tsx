import type { Metadata } from "next";
import SiteShell from "@/components/layout/site-shell";
import Hero from "@/components/sections/hero";
import Features from "@/components/sections/features";
import PropertyShowcase from "@/components/sections/property-showcase";
import BlueprintReveal from "@/components/sections/blueprint-reveal";
import SocialProof from "@/components/sections/social-proof";
import PricingTeaser from "@/components/sections/pricing-teaser";
import CtaBanner from "@/components/sections/cta-banner";

export const metadata: Metadata = {
  title: "Leasemoor: List. Manage. Close.",
  description:
    "The platform powering modern real estate teams. Manage listings, nurture leads, and schedule showings, all in one beautiful workspace.",
};

export default function HomePage() {
  return (
    <SiteShell>
      <Hero />
      <Features />
      <PropertyShowcase />
      <BlueprintReveal />
      <SocialProof />
      <PricingTeaser />
      <CtaBanner />
    </SiteShell>
  );
}
