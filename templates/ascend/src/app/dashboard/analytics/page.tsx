import type { Metadata } from "next";
import { teamMembers, courses } from "@/lib/mock-data";
import { TeamAnalytics } from "@/components/dashboard/team-analytics";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Analytics" };

const totalXP = teamMembers.reduce((s, m) => s + m.xp, 0);
const totalCompletions = teamMembers.reduce((s, m) => s + m.completedCourses, 0);
const avgStreak = Math.round(teamMembers.reduce((s, m) => s + m.streak, 0) / teamMembers.length);

export default function AnalyticsPage() {
  return (
    <div className="p-6 lg:p-8 max-w-[1200px]">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-(--text-primary)">Analytics</h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Team learning activity and skill progress, last 30 days.
        </p>
      </div>

      {/* Top KPIs */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 mb-8">
        {[
          { label: "Total XP earned", value: totalXP.toLocaleString("en-US"), accent: "text-(--brand-xp)" },
          { label: "Completions", value: String(totalCompletions), accent: "text-(--brand-accent-text)" },
          { label: "Avg. streak", value: `${avgStreak}d`, accent: "text-(--brand-blue)" },
          { label: "Active courses", value: String(courses.length), accent: "text-(--text-primary)" },
        ].map(({ label, value, accent }) => (
          <div key={label} className="panel p-4">
            <p className={`text-2xl font-extrabold ${accent} tabular-nums`}>{value}</p>
            <p className="text-xs text-(--text-tertiary) mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        {/* Team analytics charts */}
        <div>
          <h2 className="text-base font-semibold text-(--text-primary) mb-4">
            Team overview
          </h2>
          <TeamAnalytics />
        </div>

        {/* Top learners */}
        <div>
          <h2 className="text-base font-semibold text-(--text-primary) mb-4">
            Leaderboard
          </h2>
          <div className="panel divide-y divide-(--border-default)">
            {[...teamMembers]
              .sort((a, b) => b.xp - a.xp)
              .map((member, i) => (
                <div key={member.id} className="flex items-center gap-3 px-4 py-3">
                  <span
                    className={`text-sm font-bold tabular-nums w-5 text-center ${
                      i === 0
                        ? "text-(--brand-xp)"
                        : i === 1
                          ? "text-(--text-secondary)"
                          : "text-(--text-tertiary)"
                    }`}
                  >
                    {i + 1}
                  </span>
                  <Avatar
                    name={member.name}
                    initials={member.initials}
                    color={member.avatarColor}
                    size="sm"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-(--text-primary) truncate">
                      {member.name}
                    </p>
                    <p className="text-[10px] text-(--text-tertiary)">{member.department}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-bold text-(--brand-xp) tabular-nums">
                      {member.xp.toLocaleString("en-US")} XP
                    </p>
                    <Badge variant="xp" className="text-[9px] px-1.5 py-0 mt-0.5">
                      {member.streak}d streak
                    </Badge>
                  </div>
                </div>
              ))}
          </div>
        </div>
      </div>
    </div>
  );
}
