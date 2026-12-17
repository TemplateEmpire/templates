import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Stores",
  description: "Visit Noir flagship locations in London, Milan, Paris, and Tokyo.",
};

const locations = [
  { city: "London", address: "1 Sample Row, Mayfair, London", hours: "Mon-Sat 10-19, Sun 12-17", tone: "obsidian" as const },
  { city: "Milan", address: "Via Esempio 1, 20121 Milano", hours: "Mon-Sat 10-19:30", tone: "champagne" as const },
  { city: "Paris", address: "1 Rue de l'Exemple, 75008 Paris", hours: "Mon-Sat 10:30-19", tone: "ivory" as const },
  { city: "Tokyo", address: "1-1-1 Sample, Chuo-ku, Tokyo", hours: "Daily 11-20", tone: "rose" as const },
];

export default function StoresPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <Reveal as="div" className="mb-10 max-w-2xl space-y-4">
            <p className="eyebrow">Store locator</p>
            <h1 className="section-title">Four small stores. Come and say hello.</h1>
            <p className="text-base leading-8 text-muted-foreground">
              Each one keeps the full collection in every size, with a fitting room you can have to yourself.
            </p>
          </Reveal>
          <div className="grid gap-6 sm:grid-cols-2">
            {locations.map((loc, i) => (
              <Reveal key={loc.city} delay={0.1 * (i + 1)}>
                <div className="cut-panel overflow-hidden">
                  <AtelierStage tone={loc.tone} compact className="min-h-[14rem] border-0 border-b border-border" />
                  <div className="p-6">
                    <h2 className="font-display text-2xl text-foreground">{loc.city}</h2>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">{loc.address}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{loc.hours}</p>
                    <Button asChild variant="secondary" size="sm" className="mt-4">
                      <Link href="/contact/">Book appointment</Link>
                    </Button>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
