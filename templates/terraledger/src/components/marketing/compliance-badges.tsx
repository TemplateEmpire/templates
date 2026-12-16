/* Server Component — renders static markup only; the scroll-triggered
   entrance animations are isolated inside <RevealOnScroll> (the only client
   boundary in this subtree), so this file does NOT need `'use client'`.
   Keeping it server-rendered means the section's JSX never reaches the
   client bundle / hydration. */
import { ShieldCheck } from 'lucide-react';
import { RevealOnScroll } from '@/components/ui/reveal-on-scroll';

/* DEMO_CONTENT
 * FRAMEWORKS below are sample placeholders. Hardcoded CSRD / GHG
 * Protocol / ISO 14064 / SBTi / SEC Climate compliance claims on a
 * TEMPLATE create FTC Green Guides §260.5, UK CMA Green Claims Code §4
 * and EU Empowering Consumers Directive (2024/825) exposure. Developers
 * shipping unedited become liable for unsubstantiated certification +
 * regulatory-alignment claims. Only list frameworks you have a
 * substantiated claim to support — confirm each framework against
 * your actual implementation before publishing. */
const FRAMEWORKS = [
  { name: 'CSRD / ESRS', desc: 'Map emissions data straight to ESRS E1 disclosure requirements.' },
  { name: 'GHG Protocol', desc: 'Scope 1, 2, and 3 accounting on the GHG Protocol Corporate Standard.' },
  { name: 'TCFD', desc: 'Climate risk and governance disclosures across all four TCFD pillars.' },
  { name: 'SBTi', desc: 'Track progress against near-term and net-zero science-based targets.' },
  { name: 'CDP', desc: 'Export CDP-formatted responses without re-keying a single figure.' },
  { name: 'GRI', desc: 'Generate GRI Standards disclosures from the same underlying data model.' },
] as const;

export function ComplianceBadges() {
  return (
    <section className="relative overflow-hidden" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="text-center mb-10">
          <h2 className="font-display text-3xl font-bold sm:text-4xl">
            Built for the frameworks your auditors expect
          </h2>
          <p className="mt-4 text-muted-foreground text-lg">
            One dataset, every disclosure. Generate framework-ready reports from a single emissions ledger.
          </p>
        </RevealOnScroll>

        <RevealOnScroll
          variant="fade-up"
          delayMs={100}
          className="grid sm:grid-cols-3 lg:grid-cols-5 gap-3"
        >
          {FRAMEWORKS.map((fw, i) => (
            <RevealOnScroll
              key={fw.name}
              variant="scale-in"
              delayMs={100 + i * 70}
              className="rounded-xl border border-border bg-card p-4 hover:border-primary/30 hover:bg-primary/5 hover:shadow-md transition-all duration-300"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary/10 mb-3">
                <ShieldCheck className="h-5 w-5 text-primary" aria-hidden="true" />
              </div>
              <p className="text-sm font-semibold text-foreground">
                {fw.name}
              </p>
              <p className="mt-1 text-xs text-muted-foreground leading-snug">
                {fw.desc}
              </p>
            </RevealOnScroll>
          ))}
        </RevealOnScroll>

        <RevealOnScroll variant="fade-in" delayMs={400} className="mt-8">
          <p className="text-center text-sm text-muted-foreground">
            Updated as reporting standards evolve. No manual rework required.
          </p>
        </RevealOnScroll>
      </div>
    </section>
  );
}
