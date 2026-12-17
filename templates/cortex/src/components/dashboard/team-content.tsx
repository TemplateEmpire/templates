import { UserPlus, MoreVertical, Shield } from "lucide-react";
import { teamMembers } from "@/lib/mock-data-extended";
import { Badge } from "@/components/ui/badge";

const ROLE_COLORS = {
  owner: "text-(--brand-violet)",
  admin: "text-(--brand-violet)",
  developer: "text-(--status-running)",
  viewer: "text-(--text-tertiary)",
};

export function TeamContent() {
  return (
    <div className="p-6 flex flex-col gap-6">
      <div className="flex items-center justify-between mb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-(--text-primary)">Team</h1>
          <p className="text-sm text-(--text-secondary) mt-1.5">
            Manage workspace members and their permissions.
          </p>
        </div>
        <button
          type="button"
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-(--brand-violet) text-(--bg-deep) text-xs font-semibold hover:opacity-90 transition-opacity"
        >
          <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
          Invite member
        </button>
      </div>

      {/* Members Table */}
      <div className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-(--border-default)">
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Member</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Role</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Agents Managed</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Last Active</th>
                <th className="px-4 py-3 text-[10px] font-semibold uppercase tracking-wider text-(--text-tertiary)">Joined</th>
                <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {teamMembers.map(({ id, name, email, role, lastActive, agentsManaged, joinedAt }, i) => (
                <tr
                  key={id}
                  className="border-b border-(--border-default) last:border-b-0 animate-fade-up"
                  style={{ animationDelay: `${i * 70}ms` }}
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-(--bg-elevated) border border-(--border-accent) flex items-center justify-center text-xs font-bold text-(--brand-violet)">
                        {name.split(" ").map((n) => n[0]).join("")}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-(--text-primary)">{name}</p>
                        <p className="text-[10px] text-(--text-tertiary)">{email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-semibold capitalize flex items-center gap-1 ${ROLE_COLORS[role]}`}>
                      {role === "owner" && <Shield className="w-3 h-3" aria-hidden="true" />}
                      {role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs font-mono text-(--text-primary)">{agentsManaged}</td>
                  <td className="px-4 py-3">
                    <Badge variant={lastActive === "Online" ? "running" : "idle"}>
                      {lastActive}
                    </Badge>
                  </td>
                  <td className="px-4 py-3 text-xs text-(--text-secondary)">{joinedAt}</td>
                  <td className="px-4 py-3">
                    <button
                      type="button"
                      aria-label={`Actions for ${name}`}
                      className="inline-flex size-8 items-center justify-center rounded-md text-(--text-tertiary) hover:text-(--text-primary) transition-colors"
                    >
                      <MoreVertical className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
