import { Footer } from '@/components/landing/footer';
import { InkwellLanding } from '@/components/landing/inkwell-landing';
import { SmoothScroll } from '@/components/layout/smooth-scroll';
import { MarketingHeader } from '@/components/landing/marketing-header';

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SmoothScroll />
      <MarketingHeader isLanding />

      <main id="main-content" tabIndex={-1} className="flex-1">
        <InkwellLanding />
      </main>

      <Footer />
    </div>
  );
}
