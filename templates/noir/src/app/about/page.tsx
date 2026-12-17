import type { Metadata } from "next";
import { Reveal } from "@/components/motion/reveal";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { SiteShell } from "@/components/layout/site-shell";
import { AboutPathDraw } from "@/components/visual/about-path-draw";

export const metadata: Metadata = {
  title: "Brand",
  description: "Who we are, how we work, and why the collection is so small.",
};

const principles = [
  "Two small collections a year",
  "One production run for each piece",
  "Repairs for as long as you own it",
  "Fabrics chosen before the drawings start",
];

export default function AboutPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:grid-cols-[0.92fr_1.08fr] lg:px-8">
          <Reveal as="div" className="space-y-5">
            <p className="eyebrow">About Noir</p>
            <h1 className="section-title">We make a few good clothes, and then we stop.</h1>
            <p className="text-base leading-8 text-muted-foreground">
              Noir is a small label with a short list. We would rather spend a year getting one coat right than fill a rail with ten we are unsure about.
            </p>
            <AboutPathDraw />
            <div className="grid gap-3 border-t border-border pt-6 text-sm text-muted-foreground">
              {principles.map((principle) => (
                <div key={principle} className="border-b border-border pb-3">{principle}</div>
              ))}
            </div>
          </Reveal>
          <Reveal as="div" delay={0.12}>
            <AtelierStage tone="champagne" label="Spring 26" title="Liquid Satin Dress" className="min-h-[36rem]" />
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
