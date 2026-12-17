import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Editorial",
  description: "Long-form stories, styling guides, and behind-the-scenes features from Noir.",
};

const articles = [
  {
    title: "The Art of Restraint",
    excerpt: "Why the most confident wardrobes are built on fewer, better pieces. A conversation with the design team about editing down.",
    tone: "obsidian" as const,
    date: "March 2026",
    tag: "Design philosophy",
  },
  {
    title: "Biella to Mayfair",
    excerpt: "Tracing the journey of Noir's signature double-faced wool from an Italian heritage mill to the London flagship.",
    tone: "champagne" as const,
    date: "February 2026",
    tag: "Supply chain",
  },
  {
    title: "After Dark: Styling Guide",
    excerpt: "Three ways to wear the Liquid Satin Dress from studio to dinner, with notes on proportion, layering, and accessories.",
    tone: "rose" as const,
    date: "January 2026",
    tag: "Styling",
  },
  {
    title: "Building a Travel Capsule",
    excerpt: "Eight pieces, five days, one carry-on. A practical packing guide using the current Noir collection.",
    tone: "ivory" as const,
    date: "December 2025",
    tag: "Guides",
  },
];

export default function EditorialPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <Reveal as="div" className="mb-10 max-w-2xl space-y-4">
            <p className="eyebrow">The Journal</p>
            <h1 className="section-title">Stories, styling, and the thinking behind the collection.</h1>
            <p className="text-base leading-8 text-muted-foreground">
              Long-form features, material deep-dives, and seasonal styling guides.
              The editorial sits alongside the store, not above it.
            </p>
          </Reveal>
          <div className="grid gap-6 md:grid-cols-2">
            {articles.map((article, i) => (
              <Reveal key={article.title} delay={0.1 * (i + 1)}>
                <Link href="/lookbook/" className="cut-panel group block overflow-hidden transition-colors hover:border-primary/30">
                  <AtelierStage tone={article.tone} compact className="min-h-[16rem] border-0 border-b border-border" />
                  <div className="p-6">
                    <p className="eyebrow mb-2">{article.date}</p>
                    <h2 className="mb-2 font-display text-xl text-foreground transition-colors group-hover:text-primary">{article.title}</h2>
                    <p className="text-sm leading-6 text-muted-foreground">{article.excerpt}</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
