import dynamic from "next/dynamic";
import { Navbar } from "@/components/layout/navbar";
import { Hero } from "@/components/sections/hero";
import { PageTransition } from "@/lib/gsap-toolkit";

/* Below-fold sections lazy-loaded to reduce initial JS bundle.
 * With output:"export" the HTML is still pre-rendered — dynamic() only
 * defers JS hydration cost, keeping LCP fast on throttled mobile.
 * Hero is imported eagerly because it owns above-fold paint. */
const StatsBar         = dynamic(() => import("@/components/sections/stats-bar").then(m => ({ default: m.StatsBar })));
const Features         = dynamic(() => import("@/components/sections/features").then(m => ({ default: m.Features })));
const Testimonials     = dynamic(() => import("@/components/sections/testimonials").then(m => ({ default: m.Testimonials })));
const DashboardPreview = dynamic(() => import("@/components/sections/dashboard-preview").then(m => ({ default: m.DashboardPreview })));
const PricingPreview   = dynamic(() => import("@/components/sections/pricing-preview").then(m => ({ default: m.PricingPreview })));
const Faq            = dynamic(() => import("@/components/sections/faq").then(m => ({ default: m.Faq })));
const Cta            = dynamic(() => import("@/components/sections/cta").then(m => ({ default: m.Cta })));
const Footer         = dynamic(() => import("@/components/layout/footer").then(m => ({ default: m.Footer })));

export default function HomePage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-clip bg-(--bg-deep)">
      <Navbar />
      {/* PageTransition wraps the Hero ONLY — below-fold sections must NOT
       * sit inside the motion wrapper, because Motion's inline transform/
       * opacity styles create a containing block that breaks
       * `position: sticky` on any later scroll-pin section. */}
      <PageTransition variant="slideUp" duration={0.4}>
        <Hero />
      </PageTransition>
      <StatsBar />
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <Features />
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <Testimonials />
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <DashboardPreview />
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
