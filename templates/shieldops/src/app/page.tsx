import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { HeroSection } from "@/components/sections/hero";
import { BelowFoldSections } from "@/components/sections/below-fold-sections";
import { PageTransition } from "@/lib/gsap-toolkit";

export default function Home() {
  return (
    <>
      <SiteHeader />

      <main id="main-content">
        <PageTransition variant="slideLeft" duration={0.4}>
          <HeroSection />
        </PageTransition>
        <BelowFoldSections />
      </main>

      <SiteFooter />
    </>
  );
}
