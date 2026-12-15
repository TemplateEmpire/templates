/* DEMO_CONTENT */
/*
 * Dashboard surface: renders demo seed data imported from a sibling
 * `*-data.ts` file (look for the import at the top of the source).
 * The data file carries the canonical replacement checklist; this page is
 * presentation only. Developers must replace seed data, plan limits, demo
 * counts, fake usernames, fake emails, and any plausible-looking metrics
 * before publishing. See DEMO_CONTENT.md for the full list.
 */

"use client";

import { useRef, useState } from "react";
import {
  Users, UserPlus, MoreHorizontal, Clock, ChevronDown, Trash2, X,
} from "lucide-react";
import { INITIAL_MEMBERS, ROLES, ROLE_META, AVATAR_COLORS } from "@/components/dashboard/team-data";
import type { Role, Member } from "@/components/dashboard/team-data";
import { TeamInviteForm } from "@/components/dashboard/TeamInviteForm";
import { TeamRolePermissions } from "@/components/dashboard/TeamRolePermissions";

export default function TeamPage() {
  const [members, setMembers] = useState<Member[]>(INITIAL_MEMBERS);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<number | null>(null);
  const [removeConfirm, setRemoveConfirm] = useState<number | null>(null);
  const optionsButtonRefs = useRef<Record<number, HTMLButtonElement | null>>({});

  function removeMember(id: number) {
    setMembers((prev) => prev.filter((m) => m.id !== id));
    setRemoveConfirm(null);
    setOpenMenu(null);
  }

  function changeRole(id: number, role: Role) {
    setMembers((prev) => prev.map((m) => m.id === id ? { ...m, role } : m));
    setOpenMenu(null);
  }

  function closeOptionsMenu(id: number) {
    setOpenMenu(null);
    setRemoveConfirm(null);
    optionsButtonRefs.current[id]?.focus();
  }

  const activeMembers = members.filter((m) => m.status === "active");
  const pendingMembers = members.filter((m) => m.status === "pending");

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-(--text-primary)">Team</h1>
          <p className="text-sm text-(--text-tertiary)">Manage members, roles, and invitations.</p>
        </div>
        <button type="button" onClick={() => setInviteOpen(true)} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-(--brand-accent) px-4 py-2 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)">
          <UserPlus className="h-4 w-4" /> Invite member
        </button>
      </div>


        {inviteOpen && (
          <TeamInviteForm
            onInvite={(m) => setMembers((prev) => [...prev, m])}
            onClose={() => setInviteOpen(false)}
          />
        )}


      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total members", value: members.length, color: "text-(--brand-accent-text) bg-(--brand-accent)/10" },
          { label: "Active", value: activeMembers.length, color: "text-severity-success bg-severity-success/10" },
          { label: "Pending invites", value: pendingMembers.length, color: "text-severity-warning bg-severity-warning/10" },
        ].map(({ label, value, color }) => (
          <div key={label} className="rounded-xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4">
            <div className={`mb-2 flex h-8 w-8 items-center justify-center rounded-lg ${color}`}><Users className="h-4 w-4" /></div>
            <p className="text-lg font-bold text-(--text-primary)">{value}</p>
            <p className="text-xs text-(--text-tertiary)">{label}</p>
          </div>
        ))}
      </div>

      <div className="overflow-hidden rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)]">
        <div className="border-b border-(--glass-5) px-6 py-4">
          <h2 className="text-sm font-semibold text-(--text-primary)">Members ({activeMembers.length})</h2>
        </div>
        <div className="divide-y divide-(--glass-5)">
          {activeMembers.map((member, i) => (
            <div key={member.id} className="flex items-center gap-4 px-6 py-4">
              <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${AVATAR_COLORS[i % AVATAR_COLORS.length]}`}>{member.avatar}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-(--text-primary) truncate">{member.name}</p>
                <p className="text-xs text-(--text-tertiary) truncate">{member.email}</p>
              </div>
              <div className="hidden items-center gap-1 text-xs text-(--text-tertiary) sm:flex"><Clock className="h-3 w-3" />{member.lastActive}</div>
              <div className="relative">
                <select
                  value={member.role}
                  disabled={member.role === "Owner"}
                  aria-label={`Role for ${member.name}`}
                  onChange={(event) => changeRole(member.id, event.target.value as Role)}
                  className={`min-h-11 appearance-none rounded-lg border border-transparent bg-transparent px-2.5 py-1 pr-8 text-xs font-medium transition-colors focus:border-(--brand-accent) focus:outline-none disabled:cursor-default ${ROLE_META[member.role].color} ${member.role !== "Owner" ? "cursor-pointer hover:opacity-80" : ""}`}
                >
                  {ROLES.filter((r) => member.role === "Owner" || r !== "Owner").map((role) => (
                    <option key={role} value={role}>{role}</option>
                  ))}
                </select>
                {member.role !== "Owner" && (
                  <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-current" aria-hidden="true" />
                )}
              </div>
              {member.role !== "Owner" && (
                <div className="relative">
                  <button
                    ref={(node) => { optionsButtonRefs.current[member.id] = node; }}
                    type="button"
                    onClick={() => setOpenMenu(openMenu === member.id ? null : member.id)}
                    className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-(--text-tertiary) transition-colors hover:bg-(--glass-5) hover:text-(--text-secondary)"
                    aria-label={`Options for ${member.name}`}
                    aria-expanded={openMenu === member.id}
                    aria-controls={openMenu === member.id ? `member-options-menu-${member.id}` : undefined}
                  >
                    <MoreHorizontal className="h-4 w-4" />
                  </button>
            
                    {openMenu === member.id && (
                      <div
                        id={`member-options-menu-${member.id}`}
                        role="menu"
                        tabIndex={-1}
                        onKeyDown={(event) => {
                          if (event.key === "Escape") closeOptionsMenu(member.id);
                        }}
                        className="absolute right-0 top-9 z-20 w-44 rounded-xl border border-(--glass-10) bg-(--bg-surface) py-1 shadow-xl"
                      >
                        {removeConfirm === member.id ? (
                          <div className="px-3 py-2">
                            <p className="mb-2 text-xs text-severity-error">Remove this member?</p>
                            <div className="flex gap-2">
                              <button type="button" onClick={() => removeMember(member.id)} className="min-h-11 flex-1 rounded-lg bg-severity-error/10 py-1 text-xs font-medium text-severity-error hover:bg-severity-error/20">Remove</button>
                              <button type="button" onClick={() => setRemoveConfirm(null)} className="min-h-11 flex-1 rounded-lg py-1 text-xs text-(--text-tertiary) hover:bg-(--glass-5)">Cancel</button>
                            </div>
                          </div>
                        ) : (
                          <button type="button" onClick={() => setRemoveConfirm(member.id)} className="flex min-h-11 w-full items-center gap-2 px-3 py-2 text-sm text-severity-error hover:bg-(--glass-5)">
                            <Trash2 className="h-3.5 w-3.5" /> Remove member
                          </button>
                        )}
                      </div>
                    )}
            
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {pendingMembers.length > 0 && (
        <div className="overflow-hidden rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)]">
          <div className="border-b border-(--glass-5) px-6 py-4">
            <h2 className="text-sm font-semibold text-(--text-primary)">Pending Invites ({pendingMembers.length})</h2>
          </div>
          <div className="divide-y divide-(--glass-5)">
            {pendingMembers.map((member) => (
              <div key={member.id} className="flex items-center gap-4 px-6 py-4">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-(--glass-5) text-xs font-bold text-(--text-secondary)">{member.avatar}</div>
                <div className="flex-1 min-w-0"><p className="text-sm text-(--text-tertiary) truncate">{member.email}</p></div>
                <div className="flex items-center gap-1.5 rounded-lg bg-severity-warning/10 px-2.5 py-1 text-xs font-medium text-severity-warning"><Clock className="h-3 w-3" /> Pending</div>
                <span className={`hidden rounded-lg px-2.5 py-1 text-xs font-medium sm:inline ${ROLE_META[member.role].color}`}>{member.role}</span>
                <button type="button" onClick={() => removeMember(member.id)} className="flex min-h-11 min-w-11 items-center justify-center text-(--text-tertiary) transition-colors hover:text-severity-error" aria-label="Cancel invite"><X className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </div>
      )}

      <TeamRolePermissions />
    </div>
  );
}
