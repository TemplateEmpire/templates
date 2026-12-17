import type { Metadata } from "next";
import { Badge } from "@/components/ui/badge";
import { employees, teams } from "@/lib/mock-data";

export const metadata: Metadata = { title: "Teams" };

const DEPT_COLOR: Record<string, string> = {
  Engineering: "var(--brand-rose)",
  Design: "var(--brand-coral)",
  Product: "var(--status-away)",
  Marketing: "var(--status-active)",
  Sales: "var(--viz-indigo)",
  HR: "var(--viz-magenta)",
  Finance: "var(--viz-amber)",
  Legal: "var(--text-tertiary)",
};

export default function TeamPage() {
  return (
    <div className="p-6 max-w-5xl">
      <div className="mb-8">
        <h1
          className="font-bold text-(--text-primary)"
          style={{ fontSize: "var(--step-3)" }}
        >
          Team Management
        </h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          View and manage cross-functional teams across the organisation.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {teams.map((team) => {
          const teamMembers = employees
            .filter((e) => e.department === team.department)
            .slice(0, Math.min(5, team.memberCount));
          const overflow = Math.max(0, team.memberCount - teamMembers.length);
          return (
          <div key={team.id} className="panel p-5 hover:border-(--border-hover) transition-all">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-(--bg-deep) shrink-0"
                  style={{ background: DEPT_COLOR[team.department] ?? "var(--brand-rose)" }}
                  aria-hidden="true"
                >
                  {team.name.slice(0, 2).toUpperCase()}
                </span>
                <div>
                  <h2 className="font-semibold text-sm text-(--text-primary)">
                    {team.name}
                  </h2>
                  <p className="text-xs text-(--text-tertiary)">
                    Led by {team.lead}
                  </p>
                </div>
              </div>
              <Badge variant="default">{team.department}</Badge>
            </div>
            <p className="text-sm text-(--text-secondary) leading-relaxed mb-3">
              {team.description}
            </p>
            <div className="flex items-center justify-between text-xs text-(--text-tertiary)">
              <span>{team.memberCount} members</span>
              <div className="flex -space-x-1.5">
                {teamMembers.map((member) => (
                  <span
                    key={member.id}
                    className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-(--bg-surface) text-[9px] font-semibold text-(--bg-deep)"
                    style={{ background: member.avatarColor }}
                    aria-hidden="true"
                    title={member.name}
                  >
                    {member.initials}
                  </span>
                ))}
                {overflow > 0 && (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-(--bg-elevated) border-2 border-(--bg-surface) text-[9px] font-medium text-(--text-tertiary)">
                    +{overflow}
                  </span>
                )}
              </div>
            </div>
          </div>
          );
        })}
      </div>
    </div>
  );
}
