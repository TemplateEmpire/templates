import type { Metadata } from "next";
import { LeaveItem } from "@/components/dashboard/leave-item";
import { Badge } from "@/components/ui/badge";
import { leaveRequests } from "@/lib/mock-data";

export const metadata: Metadata = { title: "Leave Calendar" };

const PENDING = leaveRequests.filter((l: { status: string }) => l.status === "pending");
const APPROVED = leaveRequests.filter((l: { status: string }) => l.status === "approved");
const REJECTED = leaveRequests.filter((l: { status: string }) => l.status === "rejected");

export default function LeavePage() {
  return (
    <div className="p-6 max-w-4xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1
            className="font-bold text-(--text-primary)"
            style={{ fontSize: "var(--step-3)" }}
          >
            Leave Calendar
          </h1>
          <p className="mt-1 text-sm text-(--text-secondary)">
            Manage time-off requests and team availability.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="pending">{PENDING.length} pending</Badge>
          <Badge variant="active">{APPROVED.length} approved</Badge>
        </div>
      </div>

      {/* Pending */}
      {PENDING.length > 0 && (
        <section className="mb-6" aria-labelledby="pending-leave-heading">
          <h2
            id="pending-leave-heading"
            className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-2 px-1"
          >
            Awaiting approval
          </h2>
          <div className="panel overflow-hidden">
            <ul className="divide-y divide-(--border-default)">
              {PENDING.map((lr) => (
                <LeaveItem key={lr.id} leave={lr} />
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Approved */}
      {APPROVED.length > 0 && (
        <section className="mb-6" aria-labelledby="approved-leave-heading">
          <h2
            id="approved-leave-heading"
            className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-2 px-1"
          >
            Approved
          </h2>
          <div className="panel overflow-hidden">
            <ul className="divide-y divide-(--border-default)">
              {APPROVED.map((lr) => (
                <LeaveItem key={lr.id} leave={lr} />
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Rejected */}
      {REJECTED.length > 0 && (
        <section aria-labelledby="rejected-leave-heading">
          <h2
            id="rejected-leave-heading"
            className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-2 px-1"
          >
            Declined
          </h2>
          <div className="panel overflow-hidden">
            <ul className="divide-y divide-(--border-default)">
              {REJECTED.map((lr) => (
                <LeaveItem key={lr.id} leave={lr} />
              ))}
            </ul>
          </div>
        </section>
      )}
    </div>
  );
}
