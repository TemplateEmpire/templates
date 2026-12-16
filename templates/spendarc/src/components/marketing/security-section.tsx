/* Server Component — composes the client <RevealOnScroll> wrapper for
   adaptive scroll-triggered entrance animations without itself needing
   client state. Desktop gets motion.div whileInView; mobile keeps CSS
   `animate-*` utilities to preserve Lighthouse mobile Perf ≥ 90.
   BorderGlow + SpotlightCard remain Client Components consumed from this
   Server parent (Next.js handles the boundary automatically). */

import type { LucideIcon } from "lucide-react";
import { ShieldCheck, CreditCard, Lock, Globe } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { SpotlightCard } from "@/components/ui/spotlight-card";
import { BorderGlow } from "@/components/ui/border-glow";
import { RevealOnScroll } from "@/components/ui/reveal-on-scroll";

/* DEMO_CONTENT: these describe features, not certifications. Only name a
 * certification that your organisation holds. */
const CERTS: Array<{ icon: LucideIcon; title: string; desc: string }> = [
  {
    icon: ShieldCheck,
    title: "Access controls",
    desc: "Role-based permissions, single sign-on and multi-factor authentication, with least privilege as the default.",
  },
  {
    icon: CreditCard,
    title: "Card data handling",
    desc: "Card numbers are tokenised, so the application never stores or displays a full number.",
  },
  {
    icon: Lock,
    title: "Security management",
    desc: "Documented policies, regular risk reviews and a named owner for every control.",
  },
  {
    icon: Globe,
    title: "Data protection",
    desc: "Export or delete personal data on request, and choose where it is stored.",
  },
];

export function SecuritySection() {
  return (
    <section className="cv-auto bg-card/40" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <RevealOnScroll variant="fade-up" className="mx-auto max-w-2xl text-center">
          <h2 className="font-sans text-3xl font-bold tracking-tight lg:text-4xl">
            Security, built in.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Strong encryption at rest and in transit. Every byte. Every transaction.
          </p>
        </RevealOnScroll>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4" style={{ marginTop: 'clamp(2rem, 4vh, 4rem)' }}>
          {CERTS.map(({ icon: Icon, title, desc }, i) => (
            <RevealOnScroll
              key={title}
              variant="fade-up"
              delayMs={i * 80}
              className="h-full"
            >
              <BorderGlow glowColor="var(--p-accent-600)" borderRadius="0.75rem" className="h-full">
                <SpotlightCard
                  spotlightColor="color-mix(in oklch, var(--p-accent-600) 10%, transparent)"
                  className="h-full rounded-xl"
                >
                  <Card className="h-full">
                    <CardContent className="p-6">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                        <Icon className="h-5 w-5 text-primary" />
                      </div>
                      <h3 className="mt-4 text-sm font-semibold text-foreground">{title}</h3>
                      <p className="mt-2 text-xs leading-relaxed text-muted-foreground">{desc}</p>
                    </CardContent>
                  </Card>
                </SpotlightCard>
              </BorderGlow>
            </RevealOnScroll>
          ))}
        </div>
      </div>
    </section>
  );
}
