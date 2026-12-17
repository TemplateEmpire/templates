import type { Metadata } from "next";
import { CollectionGrid } from "@/components/collection/collection-grid";
import { SiteShell } from "@/components/layout/site-shell";

export const metadata: Metadata = {
  title: "Collection",
  description: "Browse the current Noir collection with outerwear, dresses, tailoring, and accessories.",
  alternates: { canonical: "/collection/" },
};

export default function CollectionPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <CollectionGrid />
        </div>
      </section>
    </SiteShell>
  );
}
