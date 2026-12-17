import type { Metadata } from "next";
import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Reveal } from "@/components/motion/reveal";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { SiteShell } from "@/components/layout/site-shell";

export const metadata: Metadata = {
  title: "Visit",
  description: "Contact Noir for store visits, styling questions, or order support.",
};

export default function ContactPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <Reveal as="div" className="space-y-5">
            <p className="eyebrow">Contact</p>
            <h1 className="section-title">Book a visit, or ask us anything.</h1>
            <p className="text-base leading-8 text-muted-foreground">
              A person reads every message. We reply within one working day, usually sooner.
            </p>
            <AtelierStage tone="rose" compact className="mt-6" />
          </Reveal>
          <Reveal as="div" delay={0.12} className="cut-panel p-8 lg:p-10">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input placeholder="Name" aria-label="Name" />
              <Input placeholder="Email address" type="email" aria-label="Email address" />
              <Input placeholder="Preferred city" aria-label="Preferred city" />
              <Input placeholder="Preferred date" type="date" aria-label="Preferred date" />
            </div>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <Input placeholder="Order number or topic" aria-label="Order number or topic" />
              <Input placeholder="Visit, support, or styling" aria-label="Visit, support, or styling" />
            </div>
            <textarea
              className="mt-4 min-h-40 w-full border border-border bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none"
              placeholder="Tell Noir what you need help with: a store visit, styling support, product question, or order update."
              aria-label="Message"
            />
            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <Button size="lg">Send request</Button>
              <Button asChild size="lg" variant="secondary">
                <Link href="/stores/">See our stores</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
