import type { Metadata } from "next";
import Link from "next/link";
import { AtelierStage } from "@/components/visual/atelier-stage";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Campaigns",
  description: "Manage Noir marketing campaigns: email drops, lookbook features, and promotional events.",
};

const campaigns = [
  {
    title: "Spring 26 Launch",
    status: "Active",
    type: "Email + Lookbook",
    sent: "12,400",
    openRate: "34.2%",
    revenue: "$48,200",
    tone: "champagne" as const,
  },
  {
    title: "VIP Private Sale",
    status: "Scheduled",
    type: "Email",
    sent: "284",
    openRate: "-",
    revenue: "-",
    tone: "obsidian" as const,
  },
  {
    title: "After Dark Collection",
    status: "Completed",
    type: "Email + Editorial",
    sent: "11,800",
    openRate: "28.6%",
    revenue: "$32,400",
    tone: "rose" as const,
  },
  {
    title: "Holiday Gift Guide",
    status: "Completed",
    type: "Email + Gift Card",
    sent: "14,200",
    openRate: "42.1%",
    revenue: "$68,900",
    tone: "ivory" as const,
  },
];

export default function CampaignsPage() {
  return (
      <section className="section-frame">
        <div className="mx-auto max-w-7xl px-4 py-[clamp(3rem,6vh,5rem)] sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <Reveal as="div" className="space-y-2">
              <p className="eyebrow">Dashboard / Campaigns</p>
              <h1 className="section-title">Marketing Campaigns</h1>
            </Reveal>
            <div className="flex gap-3">
              <Button asChild variant="secondary" size="sm">
                <Link href="/dashboard/">Back to dashboard</Link>
              </Button>
              <Button size="sm">New campaign</Button>
            </div>
          </div>

          <div className="grid gap-5">
            {campaigns.map((c, i) => (
              <Reveal key={c.title} delay={0.1 * (i + 1)}>
                <div className="cut-panel grid gap-4 p-4 md:grid-cols-[12rem_1fr_auto] md:items-center">
                  <AtelierStage tone={c.tone} compact className="min-h-[10rem] md:min-h-[8rem]" />
                  <div className="space-y-2">
                    <div className="flex items-center gap-3">
                      <h2 className="font-display text-lg text-foreground">{c.title}</h2>
                      <span className={`text-[11px] font-semibold uppercase tracking-[0.18em] ${c.status === "Active" ? "text-primary" : "text-muted-foreground"}`}>
                        {c.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                      <span>Sent: {c.sent}</span>
                      <span>Open rate: {c.openRate}</span>
                      <span className="text-primary">Revenue: {c.revenue}</span>
                    </div>
                  </div>
                  <Button variant="secondary" size="sm">View</Button>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>
  );
}
