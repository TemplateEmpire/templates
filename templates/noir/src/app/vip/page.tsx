import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "VIP Membership",
  description: "Priority access, personal styling, and exclusive previews for Noir's most dedicated clients.",
};

const tiers = [
  {
    name: "Atelier",
    price: "Complimentary",
    benefits: ["Early access to new drops (24 hours)", "Priority customer support", "Complimentary gift packaging on every order"],
  },
  {
    name: "Maison",
    price: "$480 / year",
    benefits: ["Everything in Atelier", "Personal styling consultation (2x per year)", "Private sale invitations", "Complimentary alterations"],
  },
  {
    name: "Haute",
    price: "By invitation",
    benefits: ["Everything in Maison", "Bespoke commissions and custom fabric selection", "Atelier visit (Milan or London)", "Dedicated account manager"],
  },
];

export default function VipPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <Reveal as="div" className="mb-10 grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
            <div className="max-w-2xl space-y-4">
              <p className="eyebrow">Membership</p>
              <h1 className="section-title">Three tiers. One standard of care.</h1>
              <p className="text-base leading-8 text-muted-foreground">
                Noir VIP membership gives returning clients priority access, personal styling,
                and invitations to private events.
              </p>
            </div>
            <AtelierStage tone="champagne" compact className="hidden w-48 lg:block" />
          </Reveal>
          <div className="grid gap-6 md:grid-cols-3">
            {tiers.map((tier, i) => (
              <Reveal key={tier.name} delay={0.1 * (i + 1)}>
                <div className="cut-panel flex h-full flex-col p-6">
                  <p className="eyebrow mb-2">{tier.name}</p>
                  <p className="mb-4 font-display text-2xl text-foreground">{tier.price}</p>
                  <div className="flex-1 space-y-3">
                    {tier.benefits.map((b) => (
                      <div key={b} className="border-t border-border pt-3">
                        <p className="text-sm leading-6 text-muted-foreground">{b}</p>
                      </div>
                    ))}
                  </div>
                  <Button asChild size="lg" variant={i === 1 ? "default" : "secondary"} className="mt-6 w-full">
                    <Link href="/register/">{i === 2 ? "Request invitation" : "Join now"}</Link>
                  </Button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
