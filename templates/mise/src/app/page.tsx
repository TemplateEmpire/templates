import dynamic from "next/dynamic";
import { Navbar } from "@/components/layout/navbar";
import { Hero } from "@/components/sections/hero";
import { PageTransition } from "@/lib/gsap-toolkit";

/* Below-fold sections: lazy-loaded to reduce initial JS bundle. */
const StatsBar = dynamic(() => import("@/components/sections/stats-bar").then(m => ({ default: m.StatsBar })));
const Features = dynamic(() => import("@/components/sections/features").then(m => ({ default: m.Features })));
const HowItWorks = dynamic(() => import("@/components/sections/how-it-works").then(m => ({ default: m.HowItWorks })));
const RoiCalculator = dynamic(() => import("@/components/sections/roi-calculator").then(m => ({ default: m.RoiCalculator })));
const Testimonials = dynamic(() => import("@/components/sections/testimonials").then(m => ({ default: m.Testimonials })));
const DashboardTease = dynamic(() => import("@/components/sections/dashboard-tease").then(m => ({ default: m.DashboardTease })));
const PricingPreview = dynamic(() => import("@/components/sections/pricing-preview").then(m => ({ default: m.PricingPreview })));
const Faq = dynamic(() => import("@/components/sections/faq").then(m => ({ default: m.Faq })));
const Cta = dynamic(() => import("@/components/sections/cta").then(m => ({ default: m.Cta })));
const Footer = dynamic(() => import("@/components/layout/footer").then(m => ({ default: m.Footer })));

export default function HomePage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-clip bg-(--bg-deep)">
      <Navbar />
      {/* PageTransition wraps the Hero ONLY — below-fold sections must NOT be
       * inside the motion.div, because Motion's inline transform/opacity styles
       * on that wrapper create a containing block that breaks `position: sticky`
       * on the HowItWorks scroll-pin section. Matches Aria's pattern. */}
      <PageTransition variant="slideUp" duration={0.4}>
        <Hero />
      </PageTransition>
      <StatsBar />
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <Features />
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <HowItWorks />
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <RoiCalculator />
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <Testimonials />
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <DashboardTease />
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <PricingPreview />
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <Faq />
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <Cta />
      <Footer />
    </main>
  );
}
