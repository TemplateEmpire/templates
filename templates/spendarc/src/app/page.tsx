import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { HeroSection } from "@/components/marketing/hero-section";
import { RoiStatsSection } from "@/components/marketing/roi-stats-section";
import { SocialProofSection } from "@/components/marketing/social-proof-section";
import { FeaturesSection } from "@/components/marketing/features-section";
import { ProductShowcaseSection } from "@/components/marketing/product-showcase-section";
import { HowItWorksSection } from "@/components/marketing/how-it-works-section";
import { PricingPreviewSection } from "@/components/marketing/pricing-preview-section";
import { TestimonialsSection } from "@/components/marketing/testimonials-section";
import { SecuritySection } from "@/components/marketing/security-section";
import { CtaSection } from "@/components/marketing/cta-section";

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="pt-16">
        <HeroSection />
        <RoiStatsSection />
        <SocialProofSection />
        <FeaturesSection />
        <ProductShowcaseSection />
        <HowItWorksSection />
        <PricingPreviewSection />
        <TestimonialsSection />
        <SecuritySection />
        <CtaSection />
      </main>
      <SiteFooter />
    </>
  );
}
