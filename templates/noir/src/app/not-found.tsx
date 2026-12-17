import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";

export default function NotFound() {
  return (
    <SiteShell>
      <section className="section-frame border-b">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-[clamp(3rem,7vh,6rem)] sm:px-6 lg:grid-cols-[0.85fr_1.15fr] lg:items-center lg:px-8">
          <Reveal as="div" className="space-y-5">
            <p className="eyebrow">404 / Missing page</p>
            <h1 className="section-title">We could not find that page.</h1>
            <p className="text-base leading-8 text-muted-foreground">The not-found state stays in the same visual system, so even an error route feels deliberate and polished.</p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg"><Link href="/">Return home</Link></Button>
              <Button asChild size="lg" variant="secondary"><Link href="/collection/">Browse collection</Link></Button>
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <AtelierStage tone="obsidian" className="min-h-[32rem]" />
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
