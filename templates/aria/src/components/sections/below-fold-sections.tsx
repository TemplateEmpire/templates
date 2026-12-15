import { Features } from "./features";
import { ProductProof } from "./product-proof";
import { HowItWorks } from "./how-it-works";
import { ApiShowcase } from "./api-showcase";
import { PlaygroundTease } from "./playground-tease";
import { Testimonials } from "./testimonials";
import { Pricing } from "./pricing";
import { Faq } from "./faq";
import { CtaBanner } from "./cta-banner";

// NOTE: <Footer> is intentionally NOT rendered here. The homepage renders it as
// a sibling of <main> (see app/page.tsx) so the footer's contentinfo landmark
// is exposed (not demoted by being inside <main>).
export function BelowFoldSections() {
  return (
    <>
      <Features />
      <ProductProof />
      <HowItWorks />
      <ApiShowcase />
      <PlaygroundTease />
      <Testimonials />
      <Pricing />
      <Faq />
      <CtaBanner />
    </>
  );
}
