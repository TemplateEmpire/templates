import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Hero } from "@/components/sections/hero";
import { Features } from "@/components/sections/features";
import { Integrations } from "@/components/sections/integrations";
import { SocialProof } from "@/components/sections/social-proof";
import { CtaBanner } from "@/components/sections/cta-banner";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: `${SITE.name} | ${SITE.tagline}`,
  description: SITE.description,
};

export default function HomePage() {
  return (
    <SiteShell>
      <Hero />
      <Features />
      <Integrations />
      <SocialProof />
      <CtaBanner />
    </SiteShell>
  );
}
