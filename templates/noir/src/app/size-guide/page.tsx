import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Size Guide",
  description: "Measurements, fit notes, and sizing charts for Noir garments and accessories.",
};

const womenswear = [
  { size: "XS", eu: "34", uk: "6", us: "2", bust: "80", waist: "62", hip: "86" },
  { size: "S", eu: "36", uk: "8", us: "4", bust: "84", waist: "66", hip: "90" },
  { size: "M", eu: "38-40", uk: "10-12", us: "6-8", bust: "88-92", waist: "70-74", hip: "94-98" },
  { size: "L", eu: "42", uk: "14", us: "10", bust: "96", waist: "78", hip: "102" },
];

const fitNotes = [
  "Noir garments are designed with a relaxed but intentional silhouette. If you are between sizes, take the smaller one.",
  "Outerwear is cut to layer comfortably over knitwear and light tailoring.",
  "Trousers use a mid-rise straight cut. Inseam is 78cm across all sizes before hemming.",
  "Accessories are one-size unless noted. Bag dimensions are listed on each product page.",
];

export default function SizeGuidePage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
          <div className="min-w-0">
            <Reveal as="div" className="mb-8 space-y-4">
              <p className="eyebrow">Fit reference</p>
              <h1 className="section-title">Find your size with confidence.</h1>
              <p className="text-base leading-8 text-muted-foreground">
                All measurements are in centimetres. Lay a similar garment flat to compare,
                or contact our styling team for personal guidance.
              </p>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="cut-panel mb-8 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-border text-[11px] uppercase tracking-[0.18em] text-muted-foreground">
                        <th className="px-4 py-3 font-semibold">Size</th>
                        <th className="px-4 py-3 font-semibold">EU</th>
                        <th className="px-4 py-3 font-semibold">UK</th>
                        <th className="px-4 py-3 font-semibold">US</th>
                        <th className="px-4 py-3 font-semibold">Bust</th>
                        <th className="px-4 py-3 font-semibold">Waist</th>
                        <th className="px-4 py-3 font-semibold">Hip</th>
                      </tr>
                    </thead>
                    <tbody>
                      {womenswear.map((row) => (
                        <tr key={row.size} className="border-b border-border last:border-0">
                          <td className="px-4 py-3 font-medium text-foreground">{row.size}</td>
                          <td className="px-4 py-3 text-muted-foreground">{row.eu}</td>
                          <td className="px-4 py-3 text-muted-foreground">{row.uk}</td>
                          <td className="px-4 py-3 text-muted-foreground">{row.us}</td>
                          <td className="px-4 py-3 text-muted-foreground">{row.bust}</td>
                          <td className="px-4 py-3 text-muted-foreground">{row.waist}</td>
                          <td className="px-4 py-3 text-muted-foreground">{row.hip}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.2}>
              <div className="cut-panel p-6">
                <p className="eyebrow mb-4">Fit notes</p>
                <div className="space-y-3">
                  {fitNotes.map((n) => (
                    <div key={n} className="border-t border-border pt-3">
                      <p className="text-sm leading-6 text-muted-foreground">{n}</p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
          <Reveal as="div" delay={0.15} className="hidden lg:block">
            <AtelierStage tone="ivory" label="Fit reference" title="Studio Tailored Suit" className="sticky top-28 min-h-[32rem]" />
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
