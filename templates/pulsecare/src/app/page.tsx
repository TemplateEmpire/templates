"use client";

import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { HeroSection } from "@/components/marketing/hero-section";
import { BelowFoldSections } from "@/components/marketing/below-fold-sections";

export default function HomePage() {
  return (
    <div className="bg-background">
      <SiteHeader />

      <main id="main-content" className="pt-16">
        <HeroSection />
        <BelowFoldSections />
      </main>

      <SiteFooter />
    </div>
  );
}
