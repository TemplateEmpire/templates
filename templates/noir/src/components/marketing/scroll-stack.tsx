import { AtelierStage } from "@/components/visual/atelier-stage";

const steps = [
  {
    number: "01",
    title: "Cut in small runs",
    copy: "We make each piece in one run a season, in numbers we expect to sell. Pattern pieces are laid by hand so less cloth ends up on the floor.",
    tone: "obsidian" as const,
  },
  {
    number: "02",
    title: "Finished by hand",
    copy: "Hems are blind stitched, buttons are sewn with a shank, and every seam is pressed open before the lining goes in.",
    tone: "ivory" as const,
  },
  {
    number: "03",
    title: "Kept in use",
    copy: "We keep spare cloth, buttons and zips for every piece, so a repair matches the original years later.",
    tone: "champagne" as const,
  },
];

/**
 * Cards that stack while you scroll. Each one is `position: sticky` a little
 * lower than the last, so it needs no JavaScript and works without motion.
 */
export function ScrollStack() {
  return (
    <section className="page-section section-frame">
      <div className="mx-auto max-w-6xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
        <div className="mb-10 max-w-2xl space-y-4">
          <p className="eyebrow">How we make them</p>
          <h2 className="section-title">Less of it, made better.</h2>
        </div>
        <ol className="grid gap-6">
          {steps.map((step, index) => (
            <li
              key={step.number}
              className="stack-card cut-panel grid gap-6 p-6 md:sticky md:grid-cols-[1fr_20rem] md:items-center md:p-8 lg:p-10"
              style={{ top: `${7 + index * 1.5}rem` }}
            >
              <div className="space-y-5">
                <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-primary">{step.number}</p>
                <h3 className="font-display text-[clamp(2rem,4vw,3.4rem)] leading-[0.95] tracking-[-0.03em]">{step.title}</h3>
                <p className="max-w-lg text-base leading-8 text-muted-foreground">{step.copy}</p>
              </div>
              <AtelierStage tone={step.tone} compact className="min-h-[18rem]" />
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
