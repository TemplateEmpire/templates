import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export const metadata: Metadata = {
  title: "Gift Card",
  description: "Send a Noir gift card. Choose your amount, add a personal note, and deliver instantly by email.",
};

const amounts = ["$250", "$500", "$1,000", "$2,500"];

export default function GiftCardPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:grid-cols-[0.9fr_1.1fr] lg:px-8">
          <Reveal as="div" className="space-y-5">
            <p className="eyebrow">Gifting</p>
            <h1 className="section-title">Give them the choice. Send a Noir gift card.</h1>
            <p className="text-base leading-8 text-muted-foreground">
              Noir gift cards are delivered by email within minutes. The recipient can apply
              the balance to any item in the current collection.
            </p>
            <AtelierStage tone="rose" compact className="mt-6" />
          </Reveal>
          <Reveal delay={0.12}>
            <div className="cut-panel p-8 lg:p-10">
              <p className="eyebrow mb-4">Select amount</p>
              <div className="mb-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {amounts.map((a, i) => (
                  <button
                    key={a}
                    type="button"
                    className={`rounded-full border px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] transition-colors ${
                      i === 1
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-foreground hover:border-primary/40"
                    }`}
                  >
                    {a}
                  </button>
                ))}
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <Input placeholder="Recipient name" aria-label="Recipient name" />
                <Input placeholder="Recipient email" type="email" aria-label="Recipient email" />
                <Input placeholder="Your name" aria-label="Your name" />
                <Input placeholder="Your email" type="email" aria-label="Your email" />
              </div>
              <textarea
                className="mt-4 min-h-24 w-full border border-border bg-transparent px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none"
                placeholder="Add a personal note (optional)"
                aria-label="Personal note"
              />
              <div className="mt-6 grid gap-3 sm:flex">
                <Button size="lg">Send gift card</Button>
                <Button size="lg" variant="secondary">Preview email</Button>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
