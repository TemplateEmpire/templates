/* DEMO_CONTENT */
/*
 * Demo seed data for the team management screen: synthetic members,
 * role descriptions, and permissions. Replace with your real team source.
 */
import { Crown, ShieldCheck, Pencil, Users } from "lucide-react";

export type Role = "Owner" | "Admin" | "Editor" | "Viewer";
export type MemberStatus = "active" | "pending";

export interface Member {
  id: number;
  name: string;
  email: string;
  role: Role;
  avatar: string;
  status: MemberStatus;
  joinedAt: string;
  lastActive: string;
}

export const INITIAL_MEMBERS: Member[] = [
  { id: 1, name: "Demo User A", email: "demo.user.a@example.test", role: "Owner", avatar: "DA", status: "active", joinedAt: "Jan 2025", lastActive: "Now" },
  { id: 2, name: "Demo User B", email: "demo.user.b@example.test", role: "Admin", avatar: "DB", status: "active", joinedAt: "Jan 2025", lastActive: "2h ago" },
  { id: 3, name: "Demo User C", email: "demo.user.c@example.test", role: "Editor", avatar: "DC", status: "active", joinedAt: "Feb 2025", lastActive: "Yesterday" },
  { id: 4, name: "Demo User D", email: "demo.user.d@example.test", role: "Viewer", avatar: "DD", status: "active", joinedAt: "Feb 2025", lastActive: "3 days ago" },
  { id: 5, name: "Invited user", email: "demo.pending@example.test", role: "Editor", avatar: "DP", status: "pending", joinedAt: "Pending", lastActive: "Never" },
];

export const ROLES: Role[] = ["Owner", "Admin", "Editor", "Viewer"];

export const ROLE_META: Record<Role, { color: string; icon: typeof Crown; desc: string }> = {
  Owner: { color: "bg-(--brand-accent)/10 text-(--brand-accent-text)", icon: Crown, desc: "Full access + billing" },
  Admin: { color: "bg-severity-info/10 text-severity-info", icon: ShieldCheck, desc: "Manage members & settings" },
  Editor: { color: "bg-severity-success/10 text-severity-success", icon: Pencil, desc: "Create & edit content" },
  Viewer: { color: "bg-(--glass-10) text-(--text-secondary)", icon: Users, desc: "Read-only access" },
};

export const AVATAR_COLORS = [
  "bg-(--brand-accent)/20 text-(--brand-accent-text)",
  "bg-severity-info/20 text-severity-info",
  "bg-severity-success/20 text-severity-success",
  "bg-[var(--model-violet)]/20 text-[var(--model-violet)]",
  "bg-[var(--model-amber)]/20 text-[var(--model-amber)]",
];

export const PERMISSION_ROWS = [
  { label: "View content", owner: true, admin: true, editor: true, viewer: true },
  { label: "Create & edit", owner: true, admin: true, editor: true, viewer: false },
  { label: "Delete content", owner: true, admin: true, editor: false, viewer: false },
  { label: "Manage members", owner: true, admin: true, editor: false, viewer: false },
  { label: "Billing & plan", owner: true, admin: false, editor: false, viewer: false },
  { label: "API key management", owner: true, admin: true, editor: false, viewer: false },
];
