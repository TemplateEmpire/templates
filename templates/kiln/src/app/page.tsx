import { Hero } from '@/components/landing/hero';
import { StatsBar } from '@/components/landing/stats-bar';
import { Features } from '@/components/landing/features';
import { HowItWorks } from '@/components/landing/how-it-works';
import { Testimonials } from '@/components/landing/testimonials';
import { PricingTable } from '@/components/landing/pricing-table';
import { Faq } from '@/components/landing/faq';
import { CtaBanner } from '@/components/landing/cta-banner';
import { Footer } from '@/components/landing/footer';
import { SmoothScroll } from '@/components/layout/smooth-scroll';
import { MarketingHeader } from '@/components/landing/marketing-header';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SmoothScroll />
      <MarketingHeader isLanding />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <Hero />
        <StatsBar />
        <div id="features">
          <Features />
        </div>
        <HowItWorks />
        <Testimonials />
        <div id="pricing">
          <PricingTable />
        </div>
        <Faq />
        <CtaBanner />
      </main>

      <Footer />
    </div>
  );
}
