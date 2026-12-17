import type { Metadata } from "next";
import Link from "next/link";
import { Package, Layers, ShoppingBag, CreditCard, BarChart3, Plug } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Documentation",
  description: "Technical guides for managing products, inventory, orders, payments, analytics, and integrations.",
};

const DOC_CARDS = [
  {
    icon: Package,
    title: "Product Management",
    description: "Add products with editorial imagery, manage variants (size, colour, material), and publish to your storefront with rich metadata and SEO-ready slugs.",
    href: "#products",
  },
  {
    icon: Layers,
    title: "Inventory & Fulfilment",
    description: "Track stock across warehouse locations, set low-stock thresholds, and connect to fulfilment partners for premium packaging and tracked delivery.",
    href: "#inventory",
  },
  {
    icon: ShoppingBag,
    title: "Order Lifecycle",
    description: "Process orders from placement through preparation, shipment, and delivery. Handle returns, exchanges, and refund workflows with audit trails.",
    href: "#orders",
  },
  {
    icon: CreditCard,
    title: "Payments & Billing",
    description: "Accept card and wallet payments. Configure tax rules per region, generate invoices, and manage subscription-based VIP memberships.",
    href: "#payments",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reporting",
    description: "Track revenue, conversion funnels, average order value, and customer lifetime value. Export reports and connect to your BI stack via API.",
    href: "#analytics",
  },
  {
    icon: Plug,
    title: "Integrations",
    description: "Connect your ERP, shipping carriers, email marketing platform, and CRM. Use webhooks and our REST API for custom automation workflows.",
    href: "#integrations",
  },
] as const;

const SECTIONS = [
  { id: "products", title: "Product Management" },
  { id: "inventory", title: "Inventory & Fulfilment" },
  { id: "orders", title: "Order Lifecycle" },
  { id: "payments", title: "Payments & Billing" },
  { id: "analytics", title: "Analytics & Reporting" },
  { id: "integrations", title: "Integrations" },
] as const;

export default function DocsPage() {
  return (
    <SiteShell>
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <div className="flex gap-12">
            <aside className="hidden w-56 shrink-0 lg:block">
              <div className="sticky top-24 space-y-1">
                <p className="eyebrow mb-4 px-3">Contents</p>
                {SECTIONS.map((s, i) => (
                  <Link
                    key={s.id}
                    href={`#${s.id}`}
                    className={`flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm transition-colors ${
                      i === 0
                        ? "bg-card text-foreground font-medium"
                        : "text-muted-foreground hover:bg-card hover:text-foreground"
                    }`}
                  >
                    {s.title}
                  </Link>
                ))}
              </div>
            </aside>

            <div className="min-w-0 flex-1">
              <Reveal as="div" className="mb-10 space-y-4">
                <p className="eyebrow">Documentation</p>
                <h1 className="section-title">Platform guides for luxury commerce operations.</h1>
                <p className="lede">
                  Everything you need to manage products, process orders, and grow revenue with Noir.
                  Follow the guides below to go live in under a week.
                </p>
              </Reveal>

              <div className="mb-12 grid gap-4 sm:grid-cols-2">
                {DOC_CARDS.map((card, i) => (
                  <Reveal key={card.href} delay={0.08 * (i + 1)}>
                    <Link href={card.href} className="cut-panel block p-6 transition-colors hover:border-primary/30">
                      <card.icon className="mb-3 h-5 w-5 text-primary" />
                      <p className="mb-2 font-display text-lg text-foreground">{card.title}</p>
                      <p className="text-sm leading-6 text-muted-foreground">{card.description}</p>
                    </Link>
                  </Reveal>
                ))}
              </div>

              {SECTIONS.map((section) => (
                <div key={section.id} id={section.id} className="mb-10 border-t border-border pt-8">
                  <h2 className="mb-3 font-display text-xl text-foreground">{section.title}</h2>
                  <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                    Full {section.title.toLowerCase()} documentation is available inside the platform.
                    Log in to access interactive guides, video walkthroughs, and your team&apos;s
                    private knowledge base.
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </SiteShell>
  );
}
