import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Craftsmanship",
  description: "The materials, construction methods, and atelier partnerships behind every Noir piece.",
};

const techniques = [
  { title: "Double-faced wool", detail: "Woven in a single pass at a heritage mill in Biella, Italy. No bonding agents, no fusing: two faces of the same cloth." },
  { title: "Blind-stitch finishing", detail: "Hems and edges are turned by hand with a blind stitch that leaves no visible thread on the exterior face." },
  { title: "Pattern-matched seams", detail: "Every stripe and check is matched at the seam so the fabric reads as one continuous surface across the body." },
  { title: "Polished hardware", detail: "Zips, clasps, and buckles are die-cast in solid brass, hand-polished, and coated with a clear lacquer for tarnish resistance." },
];

export default function CraftsmanshipPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:grid-cols-[1.08fr_0.92fr] lg:px-8">
          <Reveal as="div" delay={0.1}>
            <AtelierStage tone="champagne" label="Spring 26" title="Liquid Satin Dress" className="min-h-[36rem]" />
          </Reveal>
          <Reveal as="div" className="space-y-5">
            <p className="eyebrow">Craft</p>
            <h1 className="section-title">Every stitch is intentional. Every material is chosen, not defaulted.</h1>
            <p className="text-base leading-8 text-muted-foreground">
              Noir partners with specialist ateliers across Italy, Portugal, and Japan. Each technique
              is selected for the garment, never applied as a house style.
            </p>
            <div className="space-y-4 pt-4">
              {techniques.map((t, i) => (
                <Reveal key={t.title} delay={0.08 * (i + 1)}>
                  <div className="cut-panel p-5">
                    <p className="eyebrow mb-2">{t.title}</p>
                    <p className="text-sm leading-6 text-muted-foreground">{t.detail}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
