import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextSheen } from "@/components/ui/text-sheen";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

export function CtaBanner() {
  return (
    <section className="cv-auto py-[clamp(5rem,8vh,7rem)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <RevealOnScroll
          variant="fade-up"
          className="panel glow-cyan rounded-2xl p-10 lg:p-16 text-center relative overflow-hidden"
        >
          <AmbientGlow
            color={[0.35, 0.12, 0.72]}
            centre={[0.5, 0.35]}
            radius={[0.8, 0.6]}
            intensity={0.18}
          />
          <div className="relative">
            <p className="text-xs font-mono font-semibold uppercase tracking-[0.2em] text-(--brand-violet) mb-4">
              Get started today
            </p>
            <h2 className="text-[clamp(1.8rem,3.5vw,2.8rem)] font-bold tracking-tight text-(--text-primary)">
              <TextSheen text="Deploy your first agent in minutes" />
            </h2>
            <p className="mt-4 text-lg text-(--text-secondary) max-w-xl mx-auto">
              No infrastructure to manage. No lock-in. Connect your LLM provider,
              define tools, and Cortex handles the rest.
            </p>
            <div className="mt-8 flex flex-wrap gap-3 justify-center">
              <Button asChild size="lg">
<Link href="/register/">Start free <ArrowRight className="w-4 h-4" aria-hidden="true" /></Link>
</Button>
              <Button asChild variant="secondary" size="lg">
<Link href="/dashboard/">Explore the demo</Link>
</Button>
            </div>
          </div>
        </RevealOnScroll>
      </div>
    </section>
  );
}
