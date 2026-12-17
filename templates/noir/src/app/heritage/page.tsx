import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Heritage",
  description: "The Noir story, from a first run of twelve pieces to today.",
};

const milestones = [
  { year: "2019", title: "First capsule", detail: "12 pieces. One atelier in Milan. Sold through a single showroom appointment." },
  { year: "2021", title: "Online store", detail: "Noir opened online and began sending orders straight from the atelier." },
  { year: "2023", title: "Second atelier", detail: "Partnership with a Portuguese outerwear specialist. Double-faced wool enters the permanent collection." },
  { year: "2024", title: "Further afield", detail: "Stores opened in Paris and Tokyo, with tracked delivery across Europe, the US and Japan." },
  { year: "2026", title: "Spring 26", detail: "Four pieces: a coat, a dress, a suit and a bag. Our shortest list so far." },
];

export default function HeritagePage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:grid-cols-[0.88fr_1.12fr] lg:px-8">
          <Reveal as="div" className="space-y-5">
            <p className="eyebrow">Our story</p>
            <h1 className="section-title">Twelve pieces, one showroom, no plan.</h1>
            <p className="text-base leading-8 text-muted-foreground">
              We began by making clothes we could not find. The list has grown shorter since then, and the clothes have got better.
            </p>
            <div className="space-y-4 pt-4">
              {milestones.map((m, i) => (
                <Reveal key={m.year} delay={0.08 * (i + 1)}>
                  <div className="flex gap-5 border-t border-border pt-4">
                    <span className="font-display text-2xl text-primary">{m.year}</span>
                    <div>
                      <p className="font-display text-lg text-foreground">{m.title}</p>
                      <p className="text-sm leading-6 text-muted-foreground">{m.detail}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </Reveal>
          <Reveal as="div" delay={0.12}>
            <AtelierStage tone="obsidian" label="Since 2019" title="Column Wool Coat" className="min-h-[36rem]" />
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
