import type { Metadata } from "next";
import { teamMembers, skills } from "@/lib/mock-data";
import { SkillHeatmap } from "@/components/dashboard/skill-heatmap";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Skill Matrix" };

const departments = Array.from(new Set(teamMembers.map((m) => m.department)));

export default function SkillMatrixPage() {
  return (
    <div className="p-6 lg:p-8 max-w-[1200px]">
      {/* Header */}
      <div className="mb-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-(--text-primary)">
              Skill Matrix
            </h1>
            <p className="mt-1 text-sm text-(--text-secondary)">
              Team-wide skill coverage across {skills.length} tracked competencies.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {departments.map((dept) => (
              <Badge key={dept} variant="default" className="text-xs">
                {dept}
              </Badge>
            ))}
          </div>
        </div>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-3 gap-4 mb-6 sm:grid-cols-3">
        <div className="panel p-4">
          <p className="text-2xl font-extrabold text-(--text-primary)">
            {teamMembers.length}
          </p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Team members</p>
        </div>
        <div className="panel p-4">
          <p className="text-2xl font-extrabold text-(--brand-accent-text)">
            {skills.length}
          </p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Skills tracked</p>
        </div>
        <div className="panel p-4">
          <p className="text-2xl font-extrabold text-(--brand-blue)">
            {Math.round(
              (teamMembers.reduce(
                (acc, m) =>
                  acc +
                  m.skills.filter((s) => s.level !== "none").length,
                0,
              ) /
                (teamMembers.length * skills.length)) *
                100,
            )}
            %
          </p>
          <p className="text-xs text-(--text-tertiary) mt-0.5">Coverage rate</p>
        </div>
      </div>

      {/* Heatmap */}
      <div className="panel p-5">
        <SkillHeatmap members={teamMembers} skills={skills} />
      </div>
    </div>
  );
}
