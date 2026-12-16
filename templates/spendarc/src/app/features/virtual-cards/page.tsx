import type { Metadata } from "next";
import { CreditCard, Lock, ShoppingBag, Eye, Snowflake, Settings2 } from "lucide-react";
import Link from "next/link";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  alternates: { canonical: "/features/virtual-cards/" },
  title: "Virtual Cards",
  description: "Issue unlimited virtual cards with per-card spend limits, merchant locks, and instant freeze controls. Full visibility into every transaction.",
};

const CAPABILITIES = [
  { icon: CreditCard, title: "Instant issuance", body: "Generate a new virtual card in seconds. Assign it to a team member, project, or vendor. Each with its own identity and limits." },
  { icon: Lock, title: "Per-card spend limits", body: "Set daily, monthly, or lifetime limits on every card. Transactions that exceed the limit are declined automatically." },
  { icon: ShoppingBag, title: "Merchant locks", body: "Restrict cards to approved merchant categories. Lock a card to only SaaS vendors, travel providers, or a specific MCC list." },
  { icon: Snowflake, title: "Freeze & revoke", body: "Freeze a card instantly from the dashboard or mobile app. Unfreeze when ready, or revoke permanently with one click." },
  { icon: Eye, title: "Real-time visibility", body: "Every swipe appears in your feed within seconds. See merchant name, amount, category, and receipt status in one view." },
  { icon: Settings2, title: "Custom card programmes", body: "Create card templates for recurring needs (travel cards, subscription cards, department cards) each with pre-set policies." },
];

export default function VirtualCardsPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen pt-16">
        {/* Hero */}
        <section className="py-[clamp(4rem,8vh,6rem)] text-center">
          <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
              <CreditCard className="h-8 w-8 text-primary" />
            </div>
            <h1 className="font-sans text-4xl font-bold text-foreground sm:text-5xl">
              Virtual cards, total control
            </h1>
            <p className="mt-6 text-lg text-muted-foreground">
              Issue unlimited virtual cards with built-in spend limits, merchant locks, and instant freeze.
              Every transaction is visible in real time. No surprises at month-end.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/register/"><Button size="lg">Start free trial</Button></Link>
              <Link href="/contact/"><Button variant="outline" size="lg">Talk to sales</Button></Link>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="border-y border-border bg-card/50 py-12">
          <div className="mx-auto max-w-5xl px-4">
            <div className="grid grid-cols-3 gap-8 text-center">
              {/* DEMO_CONTENT: replace with substantiable numbers under FTC §5. */}
              {[
                { value: "Unlimited", label: "Virtual cards" },
                { value: "Instant", label: "Card creation" },
                { value: "Per card", label: "Spend limits" },
              ].map((s) => (
                <div key={s.label}>
                  <div className="num text-3xl font-bold text-foreground">{s.value}</div>
                  <div className="mt-1 text-sm text-muted-foreground">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section className="py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <h2 className="mb-12 text-center text-2xl font-bold text-foreground">Card capabilities</h2>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {CAPABILITIES.map((cap) => (
                <div key={cap.title} className="rounded-xl border border-border bg-card p-6 transition-colors hover:border-primary/40">
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
                    <cap.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold text-foreground">{cap.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{cap.body}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border bg-secondary/30 py-16 text-center">
          <div className="mx-auto max-w-2xl px-4">
            <h2 className="text-2xl font-bold text-foreground">Ready to issue your first card?</h2>
            <p className="mt-4 text-muted-foreground">
              Start your 14-day free trial. No credit card required. Issue unlimited virtual cards from day one.
            </p>
            <div className="mt-6">
              <Link href="/register/"><Button size="lg">Start free trial</Button></Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
