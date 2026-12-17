"use client";

import type React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { products } from "@/lib/catalog";
import { Badge } from "@/components/ui/badge";

import { TextScramble } from "@/components/ui/text-scramble";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { SilkWavesBg } from "@/components/ui/silk-waves-bg";
import { useSplitReveal } from "@/lib/gsap-toolkit";

const heroMetrics = [
  {
    label: "Delivery",
    value: "48H",
    copy: "Tracked to your door",
  },
  {
    label: "Categories",
    value: "04",
    copy: "Coats to bags",
  },
  {
    label: "Returns",
    value: "14",
    copy: "Days to change your mind",
  },
];

const sizeOptions = ["XS", "S", "M", "L"];

export function HeroSection() {
  const lead = products[0]!;
  const secondary = products.slice(1, 4);

  const headlineRef = useSplitReveal({
    type: "words",
    stagger: 0.08,
    duration: 1.0,
    fromY: 30,
    ease: "power3.out",
    scrollTrigger: true,
  });

  return (
    <section className="section-frame relative overflow-hidden border-b-0">
      {/* Silk wave texture — barely visible champagne waves at the hero base */}
      <SilkWavesBg className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-[30%] opacity-60" />

      <div className="relative z-10 mx-auto flex max-w-7xl items-center px-4 py-8 sm:px-6 lg:min-h-[calc(100svh-5.25rem)] lg:px-8 lg:py-10">
        <div className="grid w-full gap-8 xl:grid-cols-[0.82fr_1.18fr] xl:items-center">
          <div className="space-y-5">
            <div className="space-y-4">
              <Badge>Spring 26 / New drop</Badge>
              <p className="eyebrow">Outerwear, dresses, tailoring, accessories</p>
            </div>
            <div className="space-y-3">
              <h1
                ref={headlineRef as React.RefObject<HTMLHeadingElement>}
                className="max-w-[11ch] font-display text-[clamp(2.6rem,4.6vw,4.6rem)] leading-[0.95] tracking-[-0.045em] text-foreground"
              >
                Four pieces. One season. Made to last.
              </h1>
              <p className="max-w-lg text-[0.94rem] leading-6 text-muted-foreground">
                A coat, a dress, a suit and a bag. Each one is cut in a small run, finished by hand, and meant to be worn for years.
              </p>
            </div>
            <div className="flex flex-col gap-4 sm:flex-row">
              <Link
                  href="/collection/"
                  prefetch={false}
                  className="inline-flex h-14 items-center justify-center rounded-full border border-primary bg-primary px-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-[color:var(--button-ink)] transition-opacity hover:opacity-90"
                  style={{ color: "var(--button-ink)" }}
                >
                  Shop the collection
                </Link>
              <Link
                href="/lookbook/"
                prefetch={false}
                className="inline-flex h-14 items-center justify-center rounded-full border border-border px-8 text-[11px] font-semibold uppercase tracking-[0.18em] text-foreground transition-colors hover:border-primary/40 hover:text-primary"
              >
                See the lookbook
              </Link>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {heroMetrics.map((metric) => (
                <article key={metric.label} className="cut-panel p-4">
                  <p className="eyebrow mb-2">{metric.label}</p>
                  <div className="flex items-end gap-2">
                    <p className="font-display text-[1.45rem] leading-none text-foreground">
                      <TextScramble charset="numbers" speed={45}>{metric.value}</TextScramble>
                    </p>
                    <p className="pb-0.5 text-[0.72rem] leading-5 text-muted-foreground">{metric.copy}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <div className="grid gap-4 lg:grid-cols-[1.12fr_0.88fr]">
            <article className="cut-panel relative overflow-hidden p-5 lg:p-6">
              <div className="mb-5 flex items-center justify-between gap-4">
                <span className="luxury-pill">New this week</span>
                <span className="luxury-pill border-primary/30 bg-primary/10 text-primary">
                  <TextScramble charset="numbers" speed={45}>{lead.price}</TextScramble>
                </span>
              </div>
              <AtelierStage
                tone={lead.tone}
                compact
                className="mb-4 min-h-[15rem] md:min-h-[18rem]"
              />
              <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-start">
                <div className="space-y-2">
                  <div>
                    <p className="eyebrow mb-2">New arrival</p>
                    <h2 className="font-display text-[1.95rem] leading-none">{lead.name}</h2>
                  </div>
                  <p className="text-sm leading-6 text-muted-foreground">{lead.description}</p>
                </div>
                <Link
                  href={`/collection/${lead.slug}`}
                  prefetch={false}
                  className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.18em] text-primary"
                >
                  View the coat
                  <ArrowUpRight size={14} />
                </Link>
              </div>
              <div className="mt-5 flex flex-wrap gap-2">
                {sizeOptions.map((size) => (
                  <span
                    key={size}
                    className="inline-flex min-w-11 items-center justify-center rounded-full border border-border px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-foreground"
                  >
                    {size}
                  </span>
                ))}
              </div>
            </article>

            <div className="grid gap-4">
              <article className="cut-panel p-5">
                <div className="mb-4 flex items-center justify-between gap-3">
                  <p className="eyebrow">New arrivals</p>
                  <Link href="/collection/" prefetch={false} className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">
                    Shop all
                  </Link>
                </div>
                <div className="space-y-4">
                  {secondary.map((product) => (
                    <div key={product.slug} className="flex items-start justify-between gap-4 border-t border-border pt-4">
                      <div>
                        <p className="eyebrow mb-2">{product.category}</p>
                        <p className="font-display text-[1.32rem] leading-none text-foreground">{product.name}</p>
                      </div>
                      <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-primary">{product.price}</p>
                    </div>
                  ))}
                </div>
              </article>

              <article className="cut-panel p-5">
                <p className="eyebrow mb-4">Your bag</p>
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4 border-t border-border pt-4 text-sm text-muted-foreground">
                    <span>Column Wool Coat</span>
                    <span className="text-foreground">$1,480</span>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-border pt-4 text-sm text-muted-foreground">
                    <span>Express delivery</span>
                    <span className="text-foreground">Included</span>
                  </div>
                  <div className="flex items-center justify-between gap-4 border-t border-border pt-4 text-sm text-muted-foreground">
                    <span>Gift box</span>
                    <span className="text-foreground">Included</span>
                  </div>
                </div>
                <div className="mt-5 rounded-[1.25rem] border border-primary/20 bg-primary/8 p-4">
                  <p className="eyebrow mb-2 text-primary">Not sure about your size?</p>
                  <p className="text-sm leading-6 text-muted-foreground">
                    Order two sizes and send one back. Returns are free in the UK for 14 days.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
