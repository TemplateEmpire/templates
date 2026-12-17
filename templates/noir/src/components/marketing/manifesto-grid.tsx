"use client";

import { CalendarDays, Images, Ruler, Scissors, Truck, Undo2 } from "lucide-react";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { MotionDiv } from "@/lib/motion";
import { snappyPop, snappyStagger } from "@/lib/animations/snappy";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { BorderGlow } from "@/components/ui/border-glow";

const modules = [
  {
    title: "Delivery in 48 hours",
    copy: "Orders placed before 2pm leave the same day, tracked from our door to yours.",
    icon: Truck,
  },
  {
    title: "Help with fit",
    copy: "Every piece has measurements in centimetres, and a stylist answers questions by email.",
    icon: Ruler,
  },
  {
    title: "Free returns",
    copy: "Send back anything unworn within 14 days. The label is already in the box.",
    icon: Undo2,
  },
  {
    title: "Repairs for life",
    copy: "Loose button, tired lining, broken zip: bring it to a store or post it to us.",
    icon: Scissors,
  },
  {
    title: "The lookbook",
    copy: "See how the pieces move and how they sit together before you choose.",
    icon: Images,
  },
  {
    title: "Private appointments",
    copy: "Try the collection with a stylist, on your own, in any of our four stores.",
    icon: CalendarDays,
  },
];

export function ManifestoGrid() {
  return (
    <section className="page-section section-frame">
      <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="mb-10 max-w-3xl space-y-4">
          <p className="eyebrow">Service</p>
          <h2 className="section-title">Looked after, before and after you buy.</h2>
          <p className="lede">
            Buying clothes online should be as easy as trying them on in a shop. These six things come with every order.
          </p>
        </RevealOnScroll>
        <MotionDiv
          className="grid gap-5 md:grid-cols-2 xl:grid-cols-3"
          variants={snappyStagger}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15 }}
        >
          {modules.map((module, index) => {
            const Icon = module.icon;
            return (
              <BorderGlow
                key={module.title}
                glowColor="var(--p-accent-600)"
                borderRadius="1.4rem"
                className="h-full"
              >
              <SpotlightCard
                spotlightColor="var(--glow-faint)"
                className="cut-panel h-full transition-shadow duration-[var(--duration-normal)] hover:shadow-[inset_0_2px_0_0_var(--brand-accent)]"
              >
                <MotionDiv
                  variants={snappyPop}
                  className="relative p-6 lg:p-8"
                >
                  <div className="flex items-center justify-between gap-4">
                    <span className="luxury-pill">0{index + 1}</span>
                    <Icon size={18} className="text-primary" />
                  </div>
                  <h3 className="mt-6 font-display text-[2.15rem] leading-none">{module.title}</h3>
                  <p className="mt-5 text-sm leading-7 text-muted-foreground">{module.copy}</p>
                </MotionDiv>
              </SpotlightCard>
              </BorderGlow>
            );
          })}
        </MotionDiv>
      </div>
    </section>
  );
}
