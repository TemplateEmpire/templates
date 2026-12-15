import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { BelowFoldSections } from "@/components/sections/below-fold-sections";
import { TrustBand } from "@/components/sections/trust-band";
import { PageTransition } from "@/lib/transitions";
import { SITE_CONFIG } from "@/lib/site-config";

/* Homepage inherits the root layout's title (`metadata.title.default`),
   which is already SITE_CONFIG.metadata.title. Setting a per-page string
   title here would double-brand it via the `%s | <brand>` template. We
   override only the description for the home route. */
export const metadata: Metadata = {
  description: SITE_CONFIG.metadata.description,
};

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-clip bg-(--bg-deep)">
        <PageTransition variant="slideUp" duration={0.4}>
          <Hero />
        </PageTransition>
        {/* Proof before feature copy, which is where the reference cohort all
            put it. Server-rendered, so it costs nothing on the client. */}
        <TrustBand />
        <BelowFoldSections />
      </main>
      <Footer />
    </>
  );
}
