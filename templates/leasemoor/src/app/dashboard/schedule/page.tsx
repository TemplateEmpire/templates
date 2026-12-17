import type { Metadata } from "next";
import { Plus } from "lucide-react";
import DashboardShell from "@/components/layout/dashboard-shell";
import ShowingCalendar from "@/components/dashboard/showing-calendar";
import { Button } from "@/components/ui/button";
import { SHOWINGS } from "@/lib/mock-data";

export const metadata: Metadata = {
  title: "Schedule",
  description: "Manage and track all property showings.",
};

export default function SchedulePage() {
  const confirmedCount = SHOWINGS.filter((s) => s.status === "confirmed").length;
  const pendingCount = SHOWINGS.filter((s) => s.status === "pending").length;

  return (
    <DashboardShell
      heading="Schedule"
      description={`${SHOWINGS.length} showings: ${confirmedCount} confirmed, ${pendingCount} pending`}
      actions={
        <Button size="sm">
          <Plus size={14} aria-hidden="true" />
          Book showing
        </Button>
      }
    >
      {/* Summary chips */}
      <div className="flex flex-wrap gap-3 mb-6">
        {[
          { label: "Total showings", value: SHOWINGS.length, color: "var(--text-primary)" },
          { label: "Confirmed", value: confirmedCount, color: "var(--status-active-text)" },
          { label: "Pending", value: pendingCount, color: "var(--status-pending-text)" },
          {
            label: "Cancelled",
            value: SHOWINGS.filter((s) => s.status === "cancelled").length,
            color: "var(--text-tertiary)",
          },
        ].map(({ label, value, color }) => (
          <div
            key={label}
            className="flex items-center gap-2 rounded-xl border px-4 py-2"
            style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
          >
            <span
              className="font-display text-xl font-bold"
              style={{ color }}
            >
              {value}
            </span>
            <span className="text-xs" style={{ color: "var(--text-secondary)" }}>
              {label}
            </span>
          </div>
        ))}
      </div>

      {/* Full calendar */}
      <section
        aria-labelledby="full-schedule-heading"
        className="rounded-2xl border p-5"
        style={{ background: "var(--bg-surface)", borderColor: "var(--scrim-white-08)" }}
      >
        <h2
          id="full-schedule-heading"
          className="font-semibold text-sm mb-5"
          style={{ color: "var(--text-primary)" }}
        >
          All upcoming showings
        </h2>
        <ShowingCalendar showings={SHOWINGS} />
      </section>
    </DashboardShell>
  );
}
