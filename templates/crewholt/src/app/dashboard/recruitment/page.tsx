import type { Metadata } from "next";
import { KanbanBoard } from "@/components/dashboard/kanban-board";
import { Badge } from "@/components/ui/badge";
import { candidates } from "@/lib/mock-data";

export const metadata: Metadata = { title: "Recruitment" };

export default function RecruitmentPage() {
  return (
    <div className="p-6 max-w-7xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-8">
        <div>
          <h1
            className="font-bold text-(--text-primary)"
            style={{ fontSize: "var(--step-3)" }}
          >
            Recruitment Pipeline
          </h1>
          <p className="mt-1 text-sm text-(--text-secondary)">
            {candidates.length} active candidates across all roles.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="rose">{candidates.filter((c) => c.stage === "interview").length} in interview</Badge>
          <Badge variant="default">{candidates.filter((c) => c.stage === "offer").length} offer stage</Badge>
          <Badge variant="active">{candidates.filter((c) => c.stage === "hired").length} hired</Badge>
        </div>
      </div>

      <KanbanBoard />
    </div>
  );
}
