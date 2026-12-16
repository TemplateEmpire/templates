import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Hero } from "@/components/sections/hero";
import { SelectedWork } from "@/components/sections/selected-work";
import { ServicesStrip } from "@/components/sections/services-strip";
import { ClientLogos } from "@/components/sections/client-logos";
import { TestimonialDisplay } from "@/components/sections/testimonial-display";
import { ProcessPreview } from "@/components/sections/process-preview";
import { JournalPreview } from "@/components/sections/journal-preview";
import { StudioCta } from "@/components/sections/studio-cta";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: `${SITE.name} | ${SITE.tagline}`,
  description: SITE.description,
};

/*
 * Landing anatomy.
 *   1. Hero             — single statement, single CTA
 *   2. Client marquee   — trust-signal strip
 *   3. Selected work    — three current case studies
 *   4. Display quote    — one featured testimonial
 *   5. Services         — three-pillar preview
 *   6. Process          — five-phase ledger
 *   7. Journal          — three most recent posts
 *   8. Closing CTA      — magnetic "Start a project"
 */
export default function HomePage() {
  return (
    <SiteShell>
      <Hero />
      <ClientLogos />
      <SelectedWork />
      <TestimonialDisplay />
      <ServicesStrip />
      <ProcessPreview />
      <JournalPreview />
      <StudioCta />
    </SiteShell>
  );
}
