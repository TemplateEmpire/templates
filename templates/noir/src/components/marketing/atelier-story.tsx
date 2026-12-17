import { ArrowUpRight } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeLeft, smoothFadeRight } from "@/lib/animations/smooth";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";
import { AtelierStage } from "@/components/visual/atelier-stage";

const services = [
  {
    title: "Choose",
    copy: "Fabric, measurements and care notes are on every product page. Ask us if you are between sizes.",
  },
  {
    title: "Order",
    copy: "Pay by card or wallet. You get a tracking link as soon as the parcel leaves.",
  },
  {
    title: "Keep",
    copy: "Your account holds receipts, care notes and repair requests for every piece you own.",
  },
];

const clientJourney = [
  "Book online and tell us what you would like to try",
  "We lay out your size, and the one either side",
  "Take it home, or have it altered and sent on",
];

export function AtelierStory() {
  return (
    <section className="page-section section-frame">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
        <MotionDiv
          variants={smoothFadeLeft}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          className="cut-panel flex flex-col justify-between p-8 lg:p-10"
        >
          <div className="space-y-4">
            <p className="eyebrow">From us to you</p>
            <h2 className="section-title">Simple to buy. Easy to keep.</h2>
            <p className="text-sm leading-7 text-muted-foreground">
              Most orders arrive within 48 hours. After that we are still here for alterations, repairs and advice.
            </p>
          </div>
          <div className="mt-8 space-y-4 text-sm text-muted-foreground">
            {services.map((service) => (
              <div key={service.title} className="border-t border-border pt-4">
                <p className="eyebrow mb-2">{service.title}</p>
                <div className="flex items-start justify-between gap-4">
                  <span className="leading-7">{service.copy}</span>
                  <ArrowUpRight size={14} className="mt-1 shrink-0 text-primary" />
                </div>
              </div>
            ))}
          </div>
        </MotionDiv>
        <div className="grid gap-6">
          <MotionDiv
            variants={smoothFadeRight}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.2 }}
            className="cut-panel p-5 lg:p-6"
          >
            <div className="grid gap-5 md:grid-cols-[0.94fr_1.06fr] md:items-center">
              <AtelierStage tone="rose" className="min-h-[18rem] md:min-h-[24rem]" />
              <div className="space-y-5">
                <div>
                  <p className="eyebrow mb-3">In store</p>
                  <h3 className="font-display text-[2.2rem] leading-none">An hour with a stylist, free of charge.</h3>
                </div>
                <div className="space-y-4 text-sm leading-7 text-muted-foreground">
                  {clientJourney.map((step, index) => (
                    <div key={step} className="border-t border-border pt-4">
                      <p className="eyebrow mb-2">0{index + 1}</p>
                      <p>{step}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </MotionDiv>
          <div className="grid gap-6 md:grid-cols-[0.92fr_1.08fr]">
            <RevealOnScroll variant="fade-up" delayMs={160}>
              <AtelierStage tone="ivory" compact className="h-full" />
            </RevealOnScroll>
            <RevealOnScroll variant="fade-up" delayMs={220} className="cut-panel p-6 lg:p-8">
              <p className="eyebrow mb-4">Good to know</p>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="border-t border-border pt-4">
                  <p className="font-display text-[1.9rem] leading-none">Same day</p>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">Orders placed before 2pm on a working day leave that afternoon.</p>
                </div>
                <div className="border-t border-border pt-4">
                  <p className="font-display text-[1.9rem] leading-none">Gift boxed</p>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">Every piece arrives in a rigid box with tissue and a care card.</p>
                </div>
                <div className="border-t border-border pt-4">
                  <p className="font-display text-[1.9rem] leading-none">Altered</p>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">Hems and sleeves adjusted at cost in any store, usually within a week.</p>
                </div>
                <div className="border-t border-border pt-4">
                  <p className="font-display text-[1.9rem] leading-none">Repaired</p>
                  <p className="mt-3 text-sm leading-6 text-muted-foreground">Buttons, zips and linings fixed for as long as you own the piece.</p>
                </div>
              </div>
            </RevealOnScroll>
          </div>
        </div>
      </div>
    </section>
  );
}
