import type { Metadata } from "next";
import { UserPlus } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import LeadRow from "@/components/dashboard/lead-row";
import { Button } from "@/components/ui/button";
import { LEADS } from "@/lib/mock-data";
import type { LeadStatus } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Leads",
  description: "Manage and track your real estate leads.",
};

const STATUS_TABS: { label: string; value: LeadStatus | "all" }[] = [
  { label: "All", value: "all" },
  { label: "New", value: "new" },
  { label: "Contacted", value: "contacted" },
  { label: "Viewing", value: "viewing" },
  { label: "Offer", value: "offer" },
  { label: "Closed", value: "closed" },
  { label: "Lost", value: "lost" },
];

export default function LeadsPage() {
  const counts: Record<string, number> = { all: LEADS.length };
  for (const l of LEADS) {
    counts[l.status] = (counts[l.status] ?? 0) + 1;
  }

  return (
    <DashboardShell
      heading="Leads"
      description={`${LEADS.length} contacts in your pipeline`}
      actions={
        <Button size="sm">
          <UserPlus size={14} aria-hidden="true" />
          Add lead
        </Button>
      }
    >
      {/* Tab bar */}
      <nav aria-label="Filter leads by status" className="flex gap-1.5 flex-wrap mb-6">
        {STATUS_TABS.map((tab, i) => (
          <button
            key={tab.value}
            type="button"
            aria-pressed={i === 0}
            className="px-3.5 py-1.5 min-h-[44px] rounded-full text-xs font-medium border transition-colors"
            style={{
              background: i === 0 ? "var(--brand-accent-subtle)" : "var(--bg-surface)",
              borderColor: i === 0 ? "var(--brand-accent)" : "var(--scrim-white-08)",
              color: i === 0 ? "var(--brand-accent-text)" : "var(--text-secondary)",
            }}
          >
            {tab.label}
            {counts[tab.value] !== undefined && (
              <span
                className="ml-1.5 px-1.5 rounded-full text-xs"
                style={{
                  background: i === 0 ? "var(--brand-accent)" : "var(--bg-elevated)",
                  color: i === 0 ? "var(--on-accent)" : "var(--text-tertiary)",
                }}
              >
                {counts[tab.value]}
              </span>
            )}
          </button>
        ))}
      </nav>

      {/* Column headers */}
      <div
        className="hidden sm:grid grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 px-3 py-2 rounded-lg text-xs font-semibold uppercase tracking-wider mb-2"
        style={{ color: "var(--text-tertiary)", background: "var(--bg-surface)" }}
        role="row"
        aria-hidden="true"
      >
        <span>Contact</span>
        <span>Source</span>
        <span>Status</span>
        <span>Last contact</span>
        <span>Interest</span>
      </div>

      {/* Lead rows */}
      <section aria-label="Lead list">
        <div
          className="rounded-2xl border overflow-hidden"
          style={{ borderColor: "var(--scrim-white-08)" }}
        >
          {LEADS.map((lead, i) => (
            <div
              key={lead.id}
              style={{
                borderTop: i > 0 ? "1px solid var(--scrim-white-06)" : undefined,
              }}
            >
              <LeadRow lead={lead} />
            </div>
          ))}
        </div>
      </section>
    </DashboardShell>
  );
}
