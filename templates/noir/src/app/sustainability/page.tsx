import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Sustainability",
  description: "How Noir chooses cloth, makes clothes, packs orders and repairs what it sells.",
};

// DEMO_CONTENT: sample commitments. Publish only what you can show evidence for.
const commitments = [
  { label: "Fabric first", detail: "We choose natural fibres that can be repaired, and list the composition of every piece." },
  { label: "Small runs", detail: "One production run a season, sized to what we expect to sell." },
  { label: "Repairs", detail: "Reinforced seams, replaceable hardware and a repair service in every store." },
  { label: "Known makers", detail: "We work with a short list of ateliers and name them on our craftsmanship page." },
  { label: "Packaging", detail: "Rigid boxes made to be kept and used again, with no plastic film." },
  { label: "Offcuts", detail: "Spare cloth is kept for repairs, then made into pouches and dust bags." },
];

export default function SustainabilityPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:px-8">
          <Reveal as="div" className="space-y-5">
            <p className="eyebrow">Responsibility</p>
            <h1 className="section-title">The best thing we can do is make less.</h1>
            <p className="text-base leading-8 text-muted-foreground">
              Clothes that last, made in numbers that sell, and mended when they wear. These are the rules we work to.
            </p>
            <div className="grid gap-3 border-t border-border pt-6">
              {commitments.map((c, i) => (
                <Reveal key={c.label} delay={0.06 * (i + 1)} as="div" className="border-b border-border pb-3">
                  <p className="eyebrow mb-1">{c.label}</p>
                  <p className="text-sm leading-6 text-muted-foreground">{c.detail}</p>
                </Reveal>
              ))}
            </div>
          </Reveal>
          <Reveal as="div" delay={0.12}>
            <AtelierStage tone="ivory" label="Spring 26" title="Studio Tailored Suit" className="min-h-[36rem]" />
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
