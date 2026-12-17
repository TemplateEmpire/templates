import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { CtaBanner } from "@/components/sections/cta-banner";
import { PricingContent } from "@/components/sections/pricing-content";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple, transparent pricing for AI agent orchestration. Free plan available. Scale as your fleet grows.",
};

export default function PricingPage() {
  return (
    <SiteShell>
      <PricingContent />
      <CtaBanner />
    </SiteShell>
  );
}
