import { Footer } from '@/components/landing/footer';
import { MarketingHeader } from '@/components/landing/marketing-header';
import { StorefrontReader } from '@/components/marketplace/storefront-reader';

export default function MarketplacePage() {
  return (
    <div className="flex min-h-screen flex-col bg-background">
      <MarketingHeader />
      <StorefrontReader />
      <Footer />
    </div>
  );
}
