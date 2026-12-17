/* Server Component — renders <RevealOnScroll> as a Client Component
   boundary. ShinyText is CSS-driven (see globals.css `.shiny-text`) so
   the chrome stays light. Static copy and section wrapper markup stay
   on the server. */
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { TextSheen } from "@/components/ui/text-sheen";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

export function CtaBanner() {
  return (
    <section className="cv-auto relative overflow-hidden bg-(--bg-elevated)" aria-labelledby="cta-title" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
        <RevealOnScroll variant="fade-up">
          <h2
            id="cta-title"
            className="text-3xl font-bold text-(--text-primary) sm:text-4xl"
          >
            <TextSheen text="Ready to build a future-ready workforce?" />
          </h2>
          <p className="mt-5 text-lg text-(--text-secondary) max-w-2xl mx-auto">
            Start with one team. Use Ascend to identify
            skill gaps, personalise learning, and track real progress.
          </p>

          <div className="mt-8 flex flex-wrap justify-center gap-4">
            <Button asChild size="lg">
              <Link href="/register/">
                Start your free trial
                <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link href="/dashboard/">Explore demo</Link>
            </Button>
          </div>

          <p className="mt-5 text-sm text-(--text-tertiary)">
            14-day free trial · No credit card · Cancel anytime
          </p>
        </RevealOnScroll>
      </div>
    </section>
  );
}
