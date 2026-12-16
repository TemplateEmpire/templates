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
const PricingPreview = dynamic(() => import("@/components/sections/pricing-preview").then(m => ({ default: m.PricingPreview })));
const Faq = dynamic(() => import("@/components/sections/faq").then(m => ({ default: m.Faq })));
const Cta = dynamic(() => import("@/components/sections/cta").then(m => ({ default: m.Cta })));
const Footer = dynamic(() => import("@/components/layout/footer").then(m => ({ default: m.Footer })));

export default function HomePage() {
  return (
    <main id="main-content" className="noise-grain relative min-h-screen overflow-x-clip bg-(--bg-deep)">
      <Navbar />
      {/*
       * PageTransition wraps the Hero ONLY — below-fold sections must NOT
       * be inside the motion.div, because Motion's inline
       * transform/opacity styles on that wrapper create a containing block
       * that breaks `position: sticky` on the HowItWorks scroll-pin
       * section.
       */}
      <PageTransition variant="slideUp" duration={0.4}>
        <Hero />
      </PageTransition>
      {/* Below-fold sections wrapped in `.section-offscreen` so the browser can
       * skip paint + layout for off-screen content until it scrolls near the
       * viewport (utility defined in globals.css; applies `content-visibility:
       * auto` with a `contain-intrinsic-size: auto 800px` placeholder).
       *
       * HowItWorks is intentionally NOT wrapped: it uses `position: sticky`
       * on the desktop scroll-pin container, and `content-visibility: auto`
       * implies `contain: paint` on the wrapper — that contained box would
       * clip the sticky scroll-pin and break the section's core behaviour. */}
      <div className="section-offscreen"><StatsBar /></div>
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <div className="section-offscreen"><Features /></div>
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <HowItWorks />
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <div className="section-offscreen"><RoiCalculator /></div>
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <div className="section-offscreen"><Testimonials /></div>
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <div className="section-offscreen"><PricingPreview /></div>
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <div className="section-offscreen"><Faq /></div>
      <div className="section-divider mx-auto max-w-5xl" aria-hidden="true" />
      <div className="section-offscreen"><Cta /></div>
      <Footer />
    </main>
  );
}
