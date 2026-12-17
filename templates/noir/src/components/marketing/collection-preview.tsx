"use client";

import type React from "react";
import { products } from "@/lib/catalog";
import { ProductCard } from "@/components/collection/product-card";
import { Reveal } from "@/components/motion/reveal";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { useParallaxLayers } from "@/lib/gsap-toolkit";

const collectionNotes = [
  {
    label: "Start with the coat",
    copy: "Double-faced wool, soft and warm. It goes over everything else here.",
  },
  {
    label: "Wear it twice a day",
    copy: "The dress and the suit work at a desk and at dinner with a change of shoes.",
  },
  {
    label: "Finish with the bag",
    copy: "Small enough for the evening, with a strap for the rest of the day.",
  },
];

export function CollectionPreview() {
  const [featured, ...secondary] = products;

  const parallaxRef = useParallaxLayers({
    layers: [
      { selector: "[data-parallax='copy']", speed: -0.4 },
      { selector: "[data-parallax='grid']", speed: -0.15 },
    ],
    scrub: true,
  });

  return (
    <section
      ref={parallaxRef as React.RefObject<HTMLElement>}
      className="page-section section-frame"
    >
      <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.76fr_1.24fr]">
          <Reveal as="div" data-parallax="copy" className="space-y-6 lg:pr-8">
            <div className="space-y-4">
              <p className="eyebrow">Spring 26</p>
              <h2 className="section-title">The whole collection, at a glance.</h2>
              <p className="text-sm leading-7 text-muted-foreground">
                Four pieces that work together, in four fabrics we know well. When a size sells out we do not remake it, so there is never a warehouse of leftovers.
              </p>
            </div>
            <div className="grid gap-3">
              {collectionNotes.map((note, index) => (
                <div key={note.label} className="cut-panel p-4">
                  <p className="eyebrow mb-2">0{index + 1} / {note.label}</p>
                  <p className="text-sm leading-6 text-muted-foreground">{note.copy}</p>
                </div>
              ))}
            </div>
          </Reveal>
          <div data-parallax="grid" className="grid gap-5">
            <RevealOnScroll variant="fade-up">
              <ProductCard product={featured!} featured />
            </RevealOnScroll>
            <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
              {secondary.map((product, index) => (
                <RevealOnScroll key={product.slug} variant="fade-up" delayMs={80 * (index + 1)}>
                  <ProductCard product={product} className="h-full" />
                </RevealOnScroll>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
