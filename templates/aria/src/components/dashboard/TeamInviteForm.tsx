/* DEMO_CONTENT */
/*
 * Demo invite form. Replace placeholder email examples, seeded pending
 * invitation behaviour, and role defaults before connecting to production
 * team-management infrastructure.
 */

"use client";

import { useState } from "react";
import { Mail, X, Check, ChevronDown } from "lucide-react";
import { ROLES, ROLE_META } from "./team-data";
import type { Role, Member } from "./team-data";
import { useManagedTimeout } from "@/hooks";

interface TeamInviteFormProps {
  onInvite: (member: Member) => void;
  onClose: () => void;
}

export function TeamInviteForm({ onInvite, onClose }: TeamInviteFormProps) {
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteRole, setInviteRole] = useState<Role>("Editor");
  const [inviteSent, setInviteSent] = useState(false);
  const scheduleAutoClose = useManagedTimeout();

  function sendInvite() {
    if (!inviteEmail.trim()) return;
    const newMember: Member = {
      id: Date.now(),
      name: "Invited user",
      email: inviteEmail.trim(),
      role: inviteRole,
      avatar: inviteEmail.trim().slice(0, 2).toUpperCase(),
      status: "pending",
      joinedAt: "Pending",
      lastActive: "Never",
    };
    onInvite(newMember);
    setInviteSent(true);
    scheduleAutoClose(() => { setInviteSent(false); onClose(); }, 2000);
  }

  return (
    <div className="rounded-xl border border-(--glass-10) bg-(--bg-surface) p-5">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-sm font-semibold text-(--text-primary)">Invite a team member</h2>
        <button type="button" onClick={onClose} aria-label="Close invite form" className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-(--text-tertiary) hover:bg-(--glass-5) hover:text-(--text-secondary)">
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      {inviteSent ? (
        <div role="status" aria-live="polite" className="flex items-center gap-2 py-2 text-sm text-severity-success">
          <Check className="h-4 w-4" aria-hidden="true" /> Invitation sent to {inviteEmail || "member"}
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="flex flex-1 items-center gap-2 rounded-lg border border-(--glass-10) bg-(--bg-elevated) px-3 py-2 transition-colors focus-within:border-(--brand-accent) focus-within:ring-1 focus-within:ring-(--brand-accent)">
            <Mail className="h-4 w-4 shrink-0 text-(--text-tertiary)" aria-hidden="true" />
            <input
              type="email"
              autoComplete="email"
              aria-label="Email address to invite"
              value={inviteEmail}
              onChange={(e) => setInviteEmail(e.target.value)}
              placeholder="teammate@example.test"
              className="flex-1 bg-transparent text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none"
              onKeyDown={(e) => { if (e.key === "Enter") sendInvite(); }}
            />
          </div>
          <div className="relative">
            <select
              value={inviteRole}
              aria-label="Invite role"
              onChange={(event) => setInviteRole(event.target.value as Role)}
              className={`min-h-11 appearance-none rounded-lg border border-transparent bg-transparent px-3 py-2 pr-9 text-sm font-medium transition-colors focus:border-(--brand-accent) focus:outline-none ${ROLE_META[inviteRole].color}`}
            >
              {ROLES.filter((r) => r !== "Owner").map((role) => (
                <option key={role} value={role}>{role}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-current" aria-hidden="true" />
          </div>
          <button
            type="button"
            onClick={sendInvite}
            disabled={!inviteEmail.trim()}
            className="inline-flex min-h-11 items-center justify-center rounded-lg bg-(--brand-accent) px-4 py-2 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-40"
          >
            Send invite
          </button>
        </div>
      )}
    </div>
  );
}
