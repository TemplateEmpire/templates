import type { Metadata } from "next";
import { approvals } from "@/lib/mock-data";
import { ApprovalItem } from "@/components/dashboard/approval-item";

export const metadata: Metadata = { title: "Approval Queue" };

export default function ApprovalsPage() {
  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-start justify-between gap-4 mb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">Approval Queue</h1>
          <p className="text-sm text-(--text-secondary) mt-1.5">
            Agent actions awaiting human review before execution.
          </p>
        </div>
        <div className="shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-(--status-error) bg-opacity-10 border border-(--status-error) border-opacity-30">
          <span className="w-1.5 h-1.5 rounded-full bg-(--status-error)" aria-hidden="true" />
          <span className="text-xs font-mono text-(--status-error)">{approvals.length} pending</span>
        </div>
      </div>

      <div className="flex flex-col gap-3" role="list" aria-label="Pending approvals">
        {approvals.map((item, i) => (
          <div key={item.id} role="listitem">
            <ApprovalItem item={item} index={i} />
          </div>
        ))}
      </div>
    </div>
  );
}
