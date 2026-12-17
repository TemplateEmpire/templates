import Link from "next/link";
import { lookbookScenes } from "@/lib/catalog";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { AtelierStage } from "@/components/visual/atelier-stage";

export function LookbookPreview() {
  return (
    <section className="page-section section-frame">
      <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
        <div className="grid gap-6 lg:grid-cols-[0.72fr_1.28fr]">
          <RevealOnScroll variant="fade-up" className="cut-panel h-fit p-8 lg:sticky lg:top-28 lg:p-10">
            <p className="eyebrow">Lookbook</p>
            <h2 className="section-title mt-4">Spring 26, in three pictures.</h2>
            <p className="mt-5 text-sm leading-7 text-muted-foreground">
              One dress, one coat, one bag. We styled each piece once, the way we would wear it ourselves.
            </p>
            <Link href="/lookbook/" className="luxury-pill mt-8">
              Open the lookbook
            </Link>
          </RevealOnScroll>
          <div className="grid gap-5">
            {lookbookScenes.map((scene, index) => (
              <RevealOnScroll
                key={scene.title}
                variant="fade-up"
                delayMs={80 * index}
                className="cut-panel grid gap-5 p-5 md:grid-cols-[0.78fr_1.22fr] md:items-center"
              >
                <AtelierStage tone={scene.tone} compact className="min-h-[18rem] md:min-h-[20rem]" />
                <div className="space-y-4">
                  <p className="eyebrow">Look 0{index + 1}</p>
                  <h3 className="font-display text-[2.1rem] leading-none">{scene.subtitle}</h3>
                  <p className="text-sm leading-7 text-muted-foreground">{scene.description}</p>
                </div>
              </RevealOnScroll>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
