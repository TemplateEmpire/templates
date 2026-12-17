import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Shipping Information",
  description: "Delivery options, timeframes, and packaging details for Noir orders.",
};

const regions = [
  { region: "United Kingdom", standard: "1-2 business days", express: "Next day", cost: "Complimentary" },
  { region: "European Union", standard: "3-5 business days", express: "1-2 business days", cost: "Complimentary over $500" },
  { region: "United States", standard: "5-7 business days", express: "2-3 business days", cost: "Complimentary over $750" },
  { region: "Rest of World", standard: "7-12 business days", express: "3-5 business days", cost: "Calculated at checkout" },
];

const packagingNotes = [
  "All orders ship in rigid boxes with a magnetic closure.",
  "Garments are wrapped in acid-free tissue with a hand-signed note card.",
  "Leather goods include a branded dust bag and care card.",
  "Gift packaging is available at checkout at no additional charge.",
];

export default function ShippingPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto max-w-3xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <Reveal as="div" className="mb-10 space-y-4">
            <p className="eyebrow">Service</p>
            <h1 className="section-title">Tracked, boxed and on time.</h1>
            <p className="text-base leading-8 text-muted-foreground">
              Every Noir order is packed by hand and shipped with full tracking.
              Delivery timeframes depend on your region and selected shipping speed.
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <div className="cut-panel mb-8 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-border text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                      <th className="px-5 py-4 font-semibold">Region</th>
                      <th className="px-5 py-4 font-semibold">Standard</th>
                      <th className="px-5 py-4 font-semibold">Express</th>
                      <th className="px-5 py-4 font-semibold">Cost</th>
                    </tr>
                  </thead>
                  <tbody>
                    {regions.map((r) => (
                      <tr key={r.region} className="border-b border-border last:border-0">
                        <td className="px-5 py-4 text-foreground">{r.region}</td>
                        <td className="px-5 py-4 text-muted-foreground">{r.standard}</td>
                        <td className="px-5 py-4 text-muted-foreground">{r.express}</td>
                        <td className="px-5 py-4 text-muted-foreground">{r.cost}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>
          <Reveal delay={0.2}>
            <div className="cut-panel p-6">
              <p className="eyebrow mb-4">Packaging</p>
              <div className="space-y-3">
                {packagingNotes.map((n) => (
                  <div key={n} className="border-t border-border pt-3">
                    <p className="text-sm leading-6 text-muted-foreground">{n}</p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
