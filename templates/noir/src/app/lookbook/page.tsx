import type { Metadata } from "next";
import { LookbookStory } from "@/components/lookbook/lookbook-story";
import { SiteShell } from "@/components/layout/site-shell";
import { Reveal } from "@/components/motion/reveal";
import { ProductStage3DLoader } from "@/components/visual/product-stage-3d-loader";

export const metadata: Metadata = {
  title: "Lookbook",
  description: "The Noir campaign page with editorial imagery and product-led storytelling.",
};

export default function LookbookPage() {
  return (
    <SiteShell>
      <section className="section-frame border-b-0">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <div className="grid gap-8 lg:grid-cols-[1fr_auto]">
            <Reveal as="div" className="max-w-3xl space-y-4">
              <p className="eyebrow">Lookbook</p>
              <h1 className="section-title">Spring 26, worn simply.</h1>
              <p className="text-base leading-8 text-muted-foreground">
                Three looks from the new collection, each built around a single piece.
              </p>
            </Reveal>
            <div className="relative hidden h-48 w-48 lg:block">
              <ProductStage3DLoader className="absolute inset-0 opacity-60" />
            </div>
          </div>
        </div>
      </section>
      <section className="section-frame border-b">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <LookbookStory />
        </div>
      </section>
    </SiteShell>
  );
}
