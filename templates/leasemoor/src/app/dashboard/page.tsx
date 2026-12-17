import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, TrendingUp, Building2, Users, Calendar } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import ListingKpis from "@/components/dashboard/listing-kpis";
import type { KpiCardProps } from "@/components/dashboard/listing-kpis";
import AgentStats from "@/components/dashboard/agent-stats";
import ShowingCalendar from "@/components/dashboard/showing-calendar";
import LeadRow from "@/components/dashboard/lead-row";
import { Button } from "@/components/ui/button";
import { LEADS, SHOWINGS, AGENTS, DASHBOARD_KPIS } from "@/lib/mock-data";
import { formatCurrency } from "@/lib/utils";
import { LiveActivityRail } from "@/components/ui/live-activity-rail";
import { LIVE_ACTIVITY_EVENTS } from "@/lib/live-activity-data";

const KPI_CARDS: KpiCardProps[] = [
  {
    label: "Active listings",
    value: String(DASHBOARD_KPIS.activeListings),
    delta: DASHBOARD_KPIS.activeListingsDelta,
    trend: "up",
    icon: Building2,
    accentColor: "var(--brand-accent)",
  },
  {
    label: "Revenue this month",
    value: formatCurrency(DASHBOARD_KPIS.revenueThisMonth),
    delta: DASHBOARD_KPIS.revenueThisMonthDelta,
    trend: "up",
    icon: TrendingUp,
    accentColor: "var(--status-active)",
  },
  {
    label: "Leads in pipeline",
    value: String(DASHBOARD_KPIS.leadsInPipeline),
    delta: DASHBOARD_KPIS.leadsInPipelineDelta,
    trend: "up",
    icon: Users,
    accentColor: "var(--chart-2)",
  },
  {
    label: "Showings this week",
    value: String(DASHBOARD_KPIS.showingsThisWeek),
    delta: DASHBOARD_KPIS.showingsThisWeekDelta,
    trend: "neutral",
    icon: Calendar,
    accentColor: "var(--status-pending)",
  },
];

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your Leasemoor portfolio overview.",
};

const IS_DEMO = process.env.NEXT_PUBLIC_DEMO_MODE === "true";

export default function DashboardPage() {
  const todayShowings = SHOWINGS.filter((s) => s.date === "Today");
  const recentLeads = LEADS.slice(0, 4);

  return (
    <DashboardShell
      heading="Dashboard"
      description="Good morning. Here&apos;s your portfolio at a glance."
      actions={
        <Link href="/dashboard/listings/">
          <Button size="sm">
            View listings
            <ArrowRight size={14} />
          </Button>
        </Link>
      }
    >
      {IS_DEMO && (
        <p className="mb-4 text-xs" style={{ color: "var(--text-tertiary)" }}>
          Demo property data; not AI-generated advice or financial guidance.
        </p>
      )}

      {/* KPIs */}
      <section aria-labelledby="kpi-heading">
        <h2 id="kpi-heading" className="sr-only">Key performance indicators</h2>
        <ListingKpis kpis={KPI_CARDS} />
      </section>

      {/* Main grid */}
      <div className="mt-8 grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Left col — agent leaderboard */}
        <section
          aria-labelledby="agents-heading"
          className="xl:col-span-2 rounded-2xl border p-5"
          style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
        >
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2
                id="agents-heading"
                className="font-semibold text-sm"
                style={{ color: "var(--text-primary)" }}
              >
                Team performance
              </h2>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
                Revenue &amp; closed deals this month
              </p>
            </div>
            <TrendingUp size={16} style={{ color: "var(--brand-accent)" }} aria-hidden="true" />
          </div>
          <div className="space-y-3">
            <AgentStats agents={AGENTS} />
          </div>
        </section>

        {/* Right col — today's showings */}
        <section
          aria-labelledby="showings-heading"
          className="rounded-2xl border p-5"
          style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
        >
          <div className="flex items-center justify-between mb-4">
            <h2
              id="showings-heading"
              className="font-semibold text-sm"
              style={{ color: "var(--text-primary)" }}
            >
              Today&apos;s showings
            </h2>
            <Link
              href="/dashboard/schedule/"
              className="text-xs underline underline-offset-4"
              style={{ color: "var(--brand-accent-text)" }}
            >
              Full schedule
            </Link>
          </div>
          {todayShowings.length > 0 ? (
            <ShowingCalendar showings={todayShowings} />
          ) : (
            <p className="text-xs py-4 text-center" style={{ color: "var(--text-tertiary)" }}>
              No showings scheduled today.
            </p>
          )}
        </section>
      </div>

      {/* Recent leads */}
      <section
        aria-labelledby="leads-heading"
        className="mt-6 rounded-2xl border p-5"
        style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
      >
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2
              id="leads-heading"
              className="font-semibold text-sm"
              style={{ color: "var(--text-primary)" }}
            >
              Recent leads
            </h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-secondary)" }}>
              Newest contacts in your pipeline
            </p>
          </div>
          <Link href="/dashboard/leads/">
            <Button size="sm" variant="outline">
              All leads
              <ArrowRight size={14} />
            </Button>
          </Link>
        </div>
        <div className="space-y-2">
          {recentLeads.map((lead) => (
            <LeadRow key={lead.id} lead={lead} />
          ))}
        </div>
      </section>

      <LiveActivityRail events={LIVE_ACTIVITY_EVENTS} className="mt-6" />
    </DashboardShell>
  );
}
