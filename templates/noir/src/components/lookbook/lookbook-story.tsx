import { lookbookScenes } from "@/lib/catalog";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeLeft, smoothFadeRight } from "@/lib/animations/smooth";
import { dramaticMaskReveal } from "@/lib/animations/dramatic";
import { AtelierStage } from "@/components/visual/atelier-stage";

export function LookbookStory() {
  return (
    <div className="space-y-10">
      {lookbookScenes.map((scene, index) => {
        const isEven = index % 2 === 0;
        return (
          <section key={scene.title} className="lookbook-panel grid gap-8 border-b border-border py-10 lg:grid-cols-[0.72fr_1.28fr] lg:items-center lg:py-0">
            <MotionDiv
              variants={isEven ? smoothFadeLeft : smoothFadeRight}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.2 }}
              className="space-y-5 px-1"
            >
              <p className="eyebrow">{scene.title}</p>
              <h2 className="section-title">{scene.subtitle}</h2>
              <p className="text-base leading-8 text-muted-foreground">{scene.description}</p>
              <p className="text-[11px] uppercase tracking-[0.28em] text-primary">Look 0{index + 1}</p>
            </MotionDiv>
            {/* The outer box is what scrolls into view. A fully masked box never counts as visible. */}
            <MotionDiv initial="hidden" whileInView="visible" viewport={{ once: true, amount: 0.2 }}>
              <MotionDiv variants={dramaticMaskReveal}>
                <AtelierStage tone={scene.tone} className="min-h-[30rem] lg:min-h-[40rem]" />
              </MotionDiv>
            </MotionDiv>
          </section>
        );
      })}
    </div>
  );
}
