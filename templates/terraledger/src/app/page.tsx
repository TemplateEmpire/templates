import type { Metadata } from 'next';
import { SiteHeader } from '@/components/marketing/site-header';
import { SiteFooter } from '@/components/marketing/site-footer';
import { HeroSection } from '@/components/marketing/hero-section';
import { BelowFoldSections } from '@/components/marketing/below-fold-sections';
import { SITE_CONFIG } from '@/config/site';

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  title: SITE_CONFIG.tagline,
  description: SITE_CONFIG.description,
};

export default function HomePage() {
  return (
    <div className="hero-grid-bg">
      <SiteHeader />
      <main id="main-content">
        <HeroSection />
        <BelowFoldSections />
      </main>
      <SiteFooter />
    </div>
  );
}
