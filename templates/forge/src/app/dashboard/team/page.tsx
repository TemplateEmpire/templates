"use client";

import { useState, type FormEvent } from "react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { Plus, Trash2, Mail, Shield } from "lucide-react";

/* DEMO_CONTENT */

type Role = "Owner" | "Admin" | "Developer" | "Read-only";

interface Member {
  id: string;
  name: string;
  email: string;
  role: Role;
  joined: string;
  avatar: string;
  status: "active" | "pending";
}

const ROLE_COLORS: Record<Role, string> = {
  Owner: "text-[var(--accent-amber)] bg-[var(--accent-amber-muted)]",
  Admin: "text-[var(--accent-violet)] bg-[var(--accent-violet-muted)]",
  Developer: "text-[var(--accent-ember)] bg-[var(--accent-ember-muted)]",
  "Read-only": "text-[var(--text-tertiary)] bg-[var(--bg-elevated)]",
};

const MEMBERS: Member[] = [
  {
    id: "1",
    name: "Sarah Whitmore",
    email: "sarah.whitmore@example.com",
    role: "Owner",
    joined: "Jan 15, 2025",
    avatar: "SW",
    status: "active",
  },
  {
    id: "2",
    name: "Priya Nair",
    email: "priya.nair@example.com",
    role: "Admin",
    joined: "Feb 3, 2025",
    avatar: "PN",
    status: "active",
  },
  {
    id: "3",
    name: "Marcus Reid",
    email: "marcus.reid@example.com",
    role: "Developer",
    joined: "Feb 20, 2025",
    avatar: "MR",
    status: "active",
  },
  {
    id: "4",
    name: "Daniel Park",
    email: "daniel.park@example.com",
    role: "Developer",
    joined: "Mar 1, 2025",
    avatar: "DP",
    status: "active",
  },
  {
    id: "5",
    name: "Invited User",
    email: "new@example.com",
    role: "Read-only",
    joined: "-",
    avatar: "?",
    status: "pending",
  },
];

const ROLE_PERMISSIONS: Record<Role, string[]> = {
  Owner: ["Full access", "Manage billing", "Delete project", "Manage team"],
  Admin: ["Full access", "Manage team", "View billing"],
  Developer: ["Read/write API keys", "Manage webhooks", "View logs"],
  "Read-only": ["View keys (masked)", "View logs", "View analytics"],
};

function nameFromEmail(email: string): string {
  const localPart = email.split("@")[0] || "Invited User";
  const name = localPart
    .split(/[._-]/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
  return name || "Invited User";
}

function avatarFromName(name: string): string {
  return (
    name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "?"
  );
}

function StatusPill({ status }: Readonly<{ status: Member["status"] }>) {
  if (status === "active") {
    return (
      <span className="flex items-center gap-1.5 text-xs text-[var(--status-success)]">
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-success)]" />
        Active
      </span>
    );
  }
  return (
    <span className="flex items-center gap-1.5 text-xs text-[var(--status-warning)]">
      <span className="h-1.5 w-1.5 rounded-full bg-[var(--status-warning)]" />
      Pending
    </span>
  );
}

export default function TeamPage() {
  const [members, setMembers] = useState(MEMBERS);
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("Developer");
  const [showInvite, setShowInvite] = useState(false);
  const [statusMessage, setStatusMessage] = useState("");

  function sendInvite(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const email = inviteEmail.trim();
    if (!email) return;
    const name = nameFromEmail(email);
    const nextMember: Member = {
      id: `invite-${Date.now()}`,
      name,
      email,
      role: inviteRole,
      joined: "-",
      avatar: avatarFromName(name),
      status: "pending",
    };
    setMembers((current) => [nextMember, ...current]);
    setInviteEmail("");
    setInviteRole("Developer");
    setShowInvite(false);
    setStatusMessage(`Invite sent to ${email}.`);
  }

  function removeMember(member: Member): void {
    setMembers((current) => current.filter((m) => m.id !== member.id));
    setStatusMessage(`${member.name} was removed from the project.`);
  }

  return (
    <MotionDiv variants={smoothStagger} initial="hidden" animate="visible" className="space-y-6">
      <MotionDiv variants={smoothFadeUp} className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-[var(--text-primary)]">Team</h1>
          <p className="mt-1 text-sm text-[var(--text-tertiary)]">Manage project members and permissions.</p>
        </div>
        <button
          type="button"
          onClick={() => setShowInvite(!showInvite)}
          className="inline-flex items-center gap-1.5 rounded-md bg-[var(--brand-accent)] px-3 py-2 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)]"
        >
          <Plus className="h-4 w-4" />
          Invite member
        </button>
      </MotionDiv>

      {showInvite && (
        <MotionDiv
          variants={smoothFadeUp}
          initial="hidden"
          animate="visible"
          className="rounded-lg border border-[var(--brand-accent)]/30 bg-[var(--bg-surface)] p-4"
        >
          <p className="mb-3 text-sm font-medium text-[var(--text-primary)]">Invite a new member</p>
          <form onSubmit={sendInvite} className="flex flex-wrap gap-2">
            <div className="relative min-w-[200px] flex-1">
              <Mail aria-hidden="true" className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-tertiary)]" />
              <input
                type="email"
                placeholder="colleague@company.com"
                aria-label="Invite email address"
                value={inviteEmail}
                onChange={(e) => setInviteEmail(e.target.value)}
                className="w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] py-2 pl-8 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--brand-accent)] focus:outline-none focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
                required
              />
            </div>
            <select
              value={inviteRole}
              aria-label="Invite role"
              onChange={(e) => setInviteRole(e.target.value as Role)}
              className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-sm text-[var(--text-secondary)] focus:outline-none focus-visible:border-[var(--brand-accent)] focus-visible:ring-1 focus-visible:ring-[var(--brand-accent)]"
            >
              {(["Admin", "Developer", "Read-only"] as const).map((role) => (
                <option key={role}>{role}</option>
              ))}
            </select>
            <button
              type="submit"
              className="rounded-md bg-[var(--brand-accent)] px-4 py-2 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)]"
            >
              Send invite
            </button>
          </form>
        </MotionDiv>
      )}

      {statusMessage && (
        <MotionDiv
          variants={smoothFadeUp}
          role="status"
          aria-live="polite"
          className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-2 text-sm text-[var(--text-secondary)]"
        >
          {statusMessage}
        </MotionDiv>
      )}

      <MotionDiv variants={smoothFadeUp} className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)]">
        <div className="hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[var(--border-primary)]">
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Member</th>
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Role</th>
                <th className="hidden px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)] md:table-cell">Joined</th>
                <th className="px-4 py-2.5 text-xs font-medium text-[var(--text-tertiary)]">Status</th>
                <th className="px-4 py-2.5">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr
                  key={member.id}
                  className="border-b border-[var(--border-primary)] transition-colors last:border-0 hover:bg-[var(--hover-bg)]"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--brand-accent)] text-[10px] font-bold text-[var(--bg-deep)]">
                        {member.avatar}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-[var(--text-primary)]">{member.name}</p>
                        <p className="text-xs text-[var(--text-tertiary)]">{member.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`rounded px-2 py-0.5 text-xs font-medium ${ROLE_COLORS[member.role]}`}>{member.role}</span>
                  </td>
                  <td className="hidden px-4 py-3 text-xs text-[var(--text-tertiary)] md:table-cell">{member.joined}</td>
                  <td className="px-4 py-3">
                    <StatusPill status={member.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    {member.role !== "Owner" && (
                      <button
                        type="button"
                        aria-label={`Remove ${member.name}`}
                        onClick={() => removeMember(member)}
                        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded text-[var(--text-tertiary)] transition-colors hover:text-[var(--status-error)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="md:hidden">
          {members.map((member) => (
            <div key={member.id} className="space-y-2 border-b border-[var(--border-primary)] px-4 py-3 last:border-0">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--brand-accent)] text-[10px] font-bold text-[var(--bg-deep)]">
                    {member.avatar}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">{member.name}</p>
                    <p className="text-xs text-[var(--text-tertiary)]">{member.email}</p>
                  </div>
                </div>
                {member.role !== "Owner" && (
                  <button
                    type="button"
                    aria-label={`Remove ${member.name}`}
                    onClick={() => removeMember(member)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded text-[var(--text-tertiary)] transition-colors hover:text-[var(--status-error)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded px-2 py-0.5 text-xs font-medium ${ROLE_COLORS[member.role]}`}>{member.role}</span>
                <StatusPill status={member.status} />
                <span className="ml-auto text-xs text-[var(--text-tertiary)]">{member.joined}</span>
              </div>
            </div>
          ))}
        </div>
      </MotionDiv>

      <MotionDiv variants={smoothFadeUp}>
        <h2 className="mb-3 flex items-center gap-2 text-sm font-medium text-[var(--text-primary)]">
          <Shield className="h-4 w-4 text-[var(--brand-accent)]" />
          Role permissions
        </h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {(Object.entries(ROLE_PERMISSIONS) as [Role, string[]][]).map(([role, permissions]) => (
            <div key={role} className="rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-3">
              <span className={`rounded px-2 py-0.5 text-xs font-medium ${ROLE_COLORS[role]}`}>{role}</span>
              <ul className="mt-2.5 space-y-1">
                {permissions.map((permission) => (
                  <li key={permission} className="text-xs text-[var(--text-tertiary)]">
                    - {permission}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </MotionDiv>
    </MotionDiv>
  );
}
