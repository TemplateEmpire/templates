import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Hero } from "@/components/sections/hero";
import { Features } from "@/components/sections/features";
import { CurriculumProgress } from "@/components/sections/curriculum-progress";
import { SocialProof } from "@/components/sections/social-proof";
import { PricingTeaser } from "@/components/sections/pricing-teaser";
import { CtaBanner } from "@/components/sections/cta-banner";

export const metadata: Metadata = {
  title: "Ascend: Close the skills gap. Accelerate your team.",
  description:
    "AI-powered corporate reskilling platform. Map skill gaps, deliver personalised learning paths, and issue verified credentials.",
};

export default function HomePage() {
  return (
    <SiteShell>
      <Hero />
      <Features />
      <CurriculumProgress />
      <SocialProof />
      <PricingTeaser />
      <CtaBanner />
    </SiteShell>
  );
}
