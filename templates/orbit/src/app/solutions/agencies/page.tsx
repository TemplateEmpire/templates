import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Users, FolderOpen, BarChart2, ArrowRight } from "lucide-react";
import { SiteShell } from "@/components/layout/site-shell";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Orbit for Agencies",
  description: `${SITE.name} for agencies: manage client projects, track billable hours, and deliver on time.`,
  alternates: { canonical: "/solutions/agencies/" },
};

const BENEFITS = [
  {
    icon: FolderOpen,
    title: "Multi-workspace",
    description: "Separate workspace per client. Full data isolation, no cross-contamination.",
  },
  {
    icon: Clock,
    title: "Billable time tracking",
    description: "Start/stop timers on any task. Export timesheets by client, project, or team member.",
  },
  {
    icon: Users,
    title: "Client-facing views",
    description: "Share read-only boards with clients. They see progress without seeing internal notes.",
  },
  {
    icon: BarChart2,
    title: "Profitability reports",
    description: "Track hours vs budget per project. Know which clients are profitable before the invoice.",
  },
];

export default function AgenciesPage() {
  return (
    <SiteShell>
      <section
        className="bg-[var(--bg-deep)]"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <p className="text-xs font-semibold tracking-widest uppercase text-[var(--brand-accent-text)] mb-6">
            Solutions / Agencies
          </p>
          <h1 className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight mb-4">
            Ship client work on time, every time
          </h1>
          <p className="text-base text-[var(--text-secondary)] max-w-lg mx-auto mb-8">
            Multi-workspace project management with billable time tracking, client-facing views, and profitability reports.
          </p>
          <Button size="lg" asChild>
            <Link href="/register/">
              Start free trial <ArrowRight size={15} />
            </Link>
          </Button>
        </div>
      </section>

      <section
        className="bg-[var(--bg-base)]"
        style={{ paddingTop: "clamp(3rem, 6vh, 8rem)", paddingBottom: "clamp(3rem, 6vh, 8rem)" }}
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {BENEFITS.map((b) => {
              const Icon = b.icon;
              return (
                <div key={b.title} className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6">
                  <div className="mb-4 h-9 w-9 rounded-lg bg-[var(--brand-accent-subtle)] flex items-center justify-center text-[var(--brand-accent-text)]">
                    <Icon size={18} strokeWidth={2} />
                  </div>
                  <h3 className="text-sm font-semibold text-[var(--text-primary)] mb-2">{b.title}</h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">{b.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section className="bg-[var(--bg-deep)] py-14 text-center">
        <div className="mx-auto max-w-xl px-4 sm:px-6">
          <blockquote className="text-base text-[var(--text-primary)] italic leading-relaxed mb-4">
            &ldquo;We manage 14 client accounts in {SITE.name}. The workspace isolation alone saved us from a data leak scare.&rdquo;
          </blockquote>
          <p className="text-xs text-[var(--text-tertiary)]">
            Jordan Reeves, COO at PixelForge Agency
          </p>
        </div>
      </section>
    </SiteShell>
  );
}
