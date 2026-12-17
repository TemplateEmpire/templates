import type { TeamMember, Skill } from "@/lib/mock-data";
import { cn } from "@/lib/utils";

interface SkillHeatmapProps {
  members: TeamMember[];
  skills: Skill[];
  className?: string;
}

const levelLabels: Record<string, string> = {
  none: "None",
  beginner: "Beginner",
  intermediate: "Intermediate",
  advanced: "Advanced",
  expert: "Expert",
};

export function SkillHeatmap({ members, skills, className }: SkillHeatmapProps) {
  return (
    <div className={cn("overflow-x-auto", className)}>
      <table className="w-full border-collapse text-sm" aria-label="Team skill matrix">
        <thead>
          <tr>
            {/* Empty corner */}
            <th
              scope="col"
              className="sticky left-0 z-10 bg-(--bg-surface) py-2 pr-4 text-left text-xs font-semibold text-(--text-tertiary) whitespace-nowrap"
            >
              Team member
            </th>
            {skills.map((skill) => (
              <th
                key={skill.id}
                scope="col"
                className="py-2 px-2 text-center text-[10px] font-semibold text-(--text-tertiary) whitespace-nowrap min-w-[72px]"
              >
                <span className="inline-block max-w-[64px] truncate" title={skill.name}>
                  {skill.name}
                </span>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-(--border-default)">
          {members.map((member) => (
            <tr
              key={member.id}
              className="hover:bg-(--bg-elevated) transition-colors"
            >
              {/* Member name */}
              <td className="sticky left-0 z-10 bg-(--bg-surface) py-2.5 pr-4 whitespace-nowrap">
                <div className="flex items-center gap-2.5">
                  <span
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[10px] font-semibold text-white"
                    style={{ background: member.avatarColor }}
                    aria-hidden
                  >
                    {member.initials}
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-(--text-primary) leading-none">
                      {member.name}
                    </p>
                    <p className="text-[10px] text-(--text-tertiary) mt-0.5">
                      {member.role}
                    </p>
                  </div>
                </div>
              </td>

              {/* Skill cells */}
              {skills.map((skill) => {
                const entry = member.skills.find((s) => s.skillId === skill.id);
                const level = entry?.level ?? "none";
                return (
                  <td
                    key={skill.id}
                    className="px-2 py-2.5 text-center"
                  >
                    <span
                      className={cn(
                        "skill-cell inline-flex h-7 w-14 items-center justify-center rounded text-[10px] font-medium",
                        `skill-${level}`,
                      )}
                      title={`${member.name} · ${skill.name}: ${levelLabels[level]}`}
                    >
                      {levelLabels[level] === "None" ? "-" : levelLabels[level].slice(0, 3)}
                    </span>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>

      {/* Legend */}
      <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-(--border-default)">
        <span className="text-xs text-(--text-tertiary) font-medium mr-1">Legend:</span>
        {["none", "beginner", "intermediate", "advanced", "expert"].map((lvl) => (
          <span key={lvl} className="flex items-center gap-1.5">
            <span className={cn("skill-cell inline-block h-4 w-12 rounded text-center text-[9px] leading-4 font-medium", `skill-${lvl}`)} />
            <span className="text-xs text-(--text-tertiary) capitalize">{lvl}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
