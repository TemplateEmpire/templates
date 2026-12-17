import { SiteShell } from "@/components/layout/site-shell";
import { AppointmentCta } from "@/components/marketing/appointment-cta";
import { AtelierStory } from "@/components/marketing/atelier-story";
import { CollectionPreview } from "@/components/marketing/collection-preview";
import { HeroSection } from "@/components/marketing/hero-section";
import { LookbookPreview } from "@/components/marketing/lookbook-preview";
import { ManifestoGrid } from "@/components/marketing/manifesto-grid";
import { ScrollStack } from "@/components/marketing/scroll-stack";

export default function HomePage() {
  return (
    <SiteShell>
      <HeroSection />
      <CollectionPreview />
      <ManifestoGrid />
      <ScrollStack />
      <LookbookPreview />
      <AtelierStory />
      <AppointmentCta />
    </SiteShell>
  );
}
