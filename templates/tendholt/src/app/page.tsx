import dynamic from "next/dynamic";
import { Hero } from "@/components/sections/hero";
import { Features } from "@/components/sections/features";
import { HowItWorks } from "@/components/sections/how-it-works";
import { PageTransition } from "@/lib/gsap-toolkit";

/* Below-fold sections: lazy-loaded to reduce initial JS bundle.
 * With output:"export" the HTML is still pre-rendered — dynamic() only defers
 * the JS hydration cost, keeping LCP fast on throttled mobile connections. */
const Testimonials = dynamic(() =>
  import("@/components/sections/testimonials").then((m) => ({ default: m.Testimonials })),
);
const DashboardTease = dynamic(() =>
  import("@/components/sections/dashboard-tease").then((m) => ({ default: m.DashboardTease })),
);
const PricingPreview = dynamic(() =>
  import("@/components/sections/pricing-preview").then((m) => ({ default: m.PricingPreview })),
);
const Faq = dynamic(() =>
  import("@/components/sections/faq").then((m) => ({ default: m.Faq })),
);
const Cta = dynamic(() =>
  import("@/components/sections/cta").then((m) => ({ default: m.Cta })),
);
const Navbar = dynamic(() =>
  import("@/components/layout/navbar").then((m) => ({ default: m.Navbar })),
);
const Footer = dynamic(() =>
  import("@/components/layout/footer").then((m) => ({ default: m.Footer })),
);

export default function HomePage() {
  return (
    <main
      id="main-content"
      className="noise-grain relative min-h-screen overflow-x-clip bg-(--bg-deep)"
    >
      <Navbar />
      <PageTransition variant="slideUp" duration={0.4}>
        <Hero />
        <Features />
        <HowItWorks />
        <Testimonials />
        <DashboardTease />
        <PricingPreview />
        <Faq />
        <Cta />
      </PageTransition>
      <Footer />
    </main>
  );
}
