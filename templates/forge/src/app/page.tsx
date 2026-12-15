"use client";

import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { HeroSection } from "@/components/sections/hero-section";
import { BelowFoldSections } from "@/components/sections/below-fold-sections";
// Direct import (not the gsap-toolkit barrel) so the page.tsx critical chunk
// doesn't pull in useSplitReveal → SplitText/ScrollTrigger/TextPlugin transitively.
import { PageTransition } from "@/lib/gsap-toolkit/page-transition";

export default function HomePage() {
  return (
    <>
      <SiteHeader />

      <main id="main-content" className="relative z-[1]">
        <PageTransition variant="fade" duration={0.25}>
          <HeroSection />
        </PageTransition>
        <div id="content" className="relative z-[2] scroll-mt-20">
          <BelowFoldSections />
        </div>
      </main>

      <SiteFooter />
    </>
  );
}
