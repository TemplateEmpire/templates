import dynamic from "next/dynamic";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { HeroSection } from "@/components/sections/hero";
import { Faq } from "@/components/sections/faq";

const TrustBar = dynamic(() => import("@/components/sections/trust-bar").then((m) => ({ default: m.TrustBar })));
const Pillars = dynamic(() => import("@/components/sections/pillars").then((m) => ({ default: m.Pillars })));
const CampaignBuilder = dynamic(() => import("@/components/sections/campaign-builder").then((m) => ({ default: m.CampaignBuilder })));
const TestimonialsSection = dynamic(() => import("@/components/sections/testimonials").then((m) => ({ default: m.TestimonialsSection })));
const PricingTeaser = dynamic(() => import("@/components/sections/pricing-teaser").then((m) => ({ default: m.PricingTeaser })));
const CtaBanner = dynamic(() => import("@/components/sections/cta-banner").then((m) => ({ default: m.CtaBanner })));

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        <HeroSection />
        <TrustBar />
        <Pillars />
        <CampaignBuilder />
        <TestimonialsSection />
        <PricingTeaser />
        <Faq />
        <CtaBanner />
      </main>
      <Footer />
    </>
  );
}
