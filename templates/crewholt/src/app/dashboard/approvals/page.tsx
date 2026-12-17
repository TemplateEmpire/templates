import type { Metadata } from "next";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Approvals" };

interface ApprovalItem {
  id: string;
  type: "leave" | "expense" | "role-change" | "equipment";
  requester: string;
  initials: string;
  summary: string;
  date: string;
  status: "pending" | "approved" | "rejected";
}

const APPROVALS: ApprovalItem[] = [
  { id: "ap-001", type: "leave", requester: "Nina Kowalski", initials: "NK", summary: "Personal leave: Mar 27-28 (2 days)", date: "Mar 20, 2026", status: "pending" },
  { id: "ap-002", type: "leave", requester: "Tom Nakamura", initials: "TN", summary: "Vacation: Apr 7-11 (5 days)", date: "Mar 18, 2026", status: "pending" },
  { id: "ap-003", type: "expense", requester: "Marcus Chen", initials: "MC", summary: "Conference registration: $450", date: "Mar 15, 2026", status: "pending" },
  { id: "ap-004", type: "equipment", requester: "James Okonkwo", initials: "JO", summary: "Ergonomic desk setup: $1,200", date: "Mar 12, 2026", status: "pending" },
  { id: "ap-005", type: "role-change", requester: "Raj Gupta", initials: "RG", summary: "Promotion: Data Engineer to Senior Data Engineer", date: "Mar 10, 2026", status: "approved" },
  { id: "ap-006", type: "leave", requester: "Liam Torres", initials: "LT", summary: "Parental leave: Mar 1 - May 31 (65 days)", date: "Feb 15, 2026", status: "approved" },
  { id: "ap-007", type: "expense", requester: "Clara Dubois", initials: "CD", summary: "Software subscription: $240/yr", date: "Feb 10, 2026", status: "rejected" },
];

const TYPE_LABEL: Record<string, string> = {
  leave: "Leave",
  expense: "Expense",
  "role-change": "Role Change",
  equipment: "Equipment",
};

const STATUS_VARIANT: Record<string, "pending" | "active" | "error"> = {
  pending: "pending",
  approved: "active",
  rejected: "error",
};

export default function ApprovalsPage() {
  const pending = APPROVALS.filter((a) => a.status === "pending");
  const resolved = APPROVALS.filter((a) => a.status !== "pending");

  return (
    <div className="p-6 max-w-4xl">
      <div className="mb-8">
        <h1
          className="font-bold text-(--text-primary)"
          style={{ fontSize: "var(--step-3)" }}
        >
          Approvals
        </h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Review and action pending leave, expense, and role-change requests.
        </p>
      </div>

      {/* Pending */}
      <section className="mb-8" aria-labelledby="pending-heading">
        <h2
          id="pending-heading"
          className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-3"
        >
          Pending ({pending.length})
        </h2>
        <div className="space-y-3">
          {pending.map((item) => (
            <div
              key={item.id}
              className="panel p-4 flex items-center gap-4"
            >
              <Avatar name={item.requester} color="var(--brand-rose)" size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-sm font-medium text-(--text-primary) truncate">
                    {item.requester}
                  </p>
                  <Badge variant="default" className="text-[10px]">
                    {TYPE_LABEL[item.type]}
                  </Badge>
                </div>
                <p className="text-xs text-(--text-secondary) truncate">
                  {item.summary}
                </p>
              </div>
              <span className="text-xs text-(--text-tertiary) shrink-0">
                {item.date}
              </span>
              <div className="flex gap-2 shrink-0">
                <Button variant="default" size="sm">
                  Approve
                </Button>
                <Button variant="ghost" size="sm">
                  Reject
                </Button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Resolved */}
      <section aria-labelledby="resolved-heading">
        <h2
          id="resolved-heading"
          className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary) mb-3"
        >
          Resolved
        </h2>
        <div className="space-y-3">
          {resolved.map((item) => (
            <div
              key={item.id}
              className="panel p-4 flex items-center gap-4 bg-(--bg-panel)"
            >
              <Avatar name={item.requester} color="var(--brand-rose)" size="sm" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-0.5">
                  <p className="text-sm font-medium text-(--text-primary) truncate">
                    {item.requester}
                  </p>
                  <Badge variant="default" className="text-[10px]">
                    {TYPE_LABEL[item.type]}
                  </Badge>
                </div>
                <p className="text-xs text-(--text-secondary) truncate">
                  {item.summary}
                </p>
              </div>
              <Badge variant={STATUS_VARIANT[item.status]} className="capitalize shrink-0">
                {item.status}
              </Badge>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
