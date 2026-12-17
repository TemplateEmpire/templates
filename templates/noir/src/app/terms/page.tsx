import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms and conditions governing your use of the Noir storefront.",
};

const sections = [
  { title: "Agreement to Terms", body: "By accessing or using the Noir storefront you agree to be bound by these Terms of Service. If you do not agree, you may not use the service. These terms apply to all visitors, users, and customers." },
  { title: "Products & Pricing", body: "All product descriptions, images, and prices are presented in good faith. Prices are shown in USD and include applicable taxes unless otherwise stated. Noir reserves the right to correct pricing errors before order confirmation." },
  { title: "Orders & Payment", body: "An order is confirmed only when payment is successfully processed and you receive a confirmation email. We accept Visa, Mastercard, American Express, Apple Pay, and Google Pay via our third-party payment processor." },
  { title: "Shipping & Delivery", body: "Orders ship within 1-2 business days. Tracked premium delivery is included on all orders. Delivery timeframes are estimates and may vary by destination. Risk of loss passes to you upon carrier handoff." },
  { title: "Returns & Exchanges", body: "Unworn items in original condition may be returned within 14 days of delivery. See our Returns Policy page for full details. Final sale items and bespoke commissions are non-returnable." },
  { title: "Intellectual Property", body: "All content on the Noir storefront, including photographs, copy, design and code, is the property of Noir Studio and may not be reproduced without written permission." },
  { title: "Limitation of Liability", body: "Noir is not liable for indirect, incidental, or consequential damages arising from your use of the service. Our total liability is limited to the amount you paid for the relevant order." },
  { title: "Governing Law", body: "These terms are governed by the laws of England and Wales. Any disputes will be resolved in the courts of London, United Kingdom." },
];

export default function TermsPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto max-w-3xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <Reveal as="div" className="mb-10 space-y-4">
            <p className="eyebrow">Legal</p>
            <h1 className="section-title">Terms of Service</h1>
            <p className="text-sm text-muted-foreground">Last updated: 1 April 2026</p>
          </Reveal>
          <div className="space-y-8">
            {sections.map((s, i) => (
              <Reveal key={s.title} delay={0.06 * (i + 1)} as="div" className="border-t border-border pt-6">
                <h2 className="mb-3 font-display text-xl text-foreground">{s.title}</h2>
                <p className="text-sm leading-7 text-muted-foreground">{s.body}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
