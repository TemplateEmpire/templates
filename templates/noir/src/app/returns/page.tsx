import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/layout/site-shell";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Returns Policy",
  description: "Noir returns, exchanges, and refund guidelines.",
};

const steps = [
  { num: "01", title: "Initiate return", detail: "Log in to your account and select the order. Choose the items you wish to return and confirm the reason." },
  { num: "02", title: "Prepare shipment", detail: "Repackage items in their original packaging. A prepaid return label will be emailed within 2 hours of your request." },
  { num: "03", title: "Ship and track", detail: "Drop the parcel at any carrier location. Track the return through your account page." },
  { num: "04", title: "Refund processed", detail: "Once received and inspected, refunds are issued to the original payment method within 5-7 business days." },
];

const policies = [
  "Returns accepted within 14 days of delivery.",
  "Items must be unworn, unwashed, and in original condition with all tags attached.",
  "Final sale items and bespoke commissions are non-returnable.",
  "Exchanges are processed as a new order with priority shipping.",
  "International returns may incur local customs charges on re-import.",
];

export default function ReturnsPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto max-w-3xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <Reveal as="div" className="mb-10 space-y-4">
            <p className="eyebrow">Service</p>
            <h1 className="section-title">Returns and exchanges made simple.</h1>
            <p className="text-base leading-8 text-muted-foreground">
              If a piece does not work, Noir makes the return process as clean as the shopping experience.
              Complimentary return shipping is included on all domestic orders.
            </p>
          </Reveal>
          <div className="mb-10 grid gap-4 sm:grid-cols-2">
            {steps.map((s, i) => (
              <Reveal key={s.num} delay={0.08 * (i + 1)}>
                <div className="cut-panel p-5">
                  <p className="eyebrow mb-2">{s.num}</p>
                  <p className="mb-2 font-display text-lg text-foreground">{s.title}</p>
                  <p className="text-sm leading-6 text-muted-foreground">{s.detail}</p>
                </div>
              </Reveal>
            ))}
          </div>
          <Reveal>
            <div className="cut-panel p-6">
              <p className="eyebrow mb-4">Policy details</p>
              <div className="space-y-3">
                {policies.map((p) => (
                  <div key={p} className="border-t border-border pt-3">
                    <p className="text-sm leading-6 text-muted-foreground">{p}</p>
                  </div>
                ))}
              </div>
              <Button asChild variant="secondary" size="sm" className="mt-6">
                <Link href="/contact/">Need help? Contact support</Link>
              </Button>
            </div>
          </Reveal>
        </div>
      </section>
    </SiteShell>
  );
}
