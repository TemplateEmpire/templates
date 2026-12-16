/* DEMO_CONTENT
 * Mock project / task / sprint / team / activity-log fixtures used to
 * populate dashboard widgets. All names, emails, project codes,
 * comments, and timestamps are fictional. Replace with a real
 * project-management API before production use — emails here are
 * placeholder fixtures, not live mailboxes.
 */
// ─── Types ────────────────────────────────────────────────────────────────────

export type Priority = "urgent" | "high" | "medium" | "low" | "none";
export type Status =
  | "backlog"
  | "todo"
  | "in-progress"
  | "in-review"
  | "done"
  | "cancelled";

export interface Member {
  id: string;
  name: string;
  initials: string;
  role: string;
  avatarColor: string;
  assignedIssues: number;
  capacity: number; // story points this sprint
}

export interface Project {
  id: string;
  name: string;
  slug: string;
  identifier: string;
  color: string;
  issueCount: number;
  completedIssues: number;
  openIssues: number;
  lead: string;
}

export interface Issue {
  id: string;
  identifier: string;
  title: string;
  status: Status;
  priority: Priority;
  projectId: string;
  assigneeId: string | null;
  labels: string[];
  storyPoints: number;
  createdAt: string;
  updatedAt: string;
  dueDate: string | null;
  description?: string;
}

export interface Sprint {
  id: string;
  name: string;
  startDate: string;
  endDate: string;
  totalPoints: number;
  completedPoints: number;
  issueIds: string[];
}

export interface ActivityEvent {
  id: string;
  type: "comment" | "status" | "assigned" | "created" | "closed" | "label";
  issueId: string;
  issueIdentifier: string;
  issueTitle: string;
  actorId: string;
  message: string;
  timestamp: string;
}

// ─── Team members ─────────────────────────────────────────────────────────────

export const TEAM: Member[] = [
  {
    id: "m1",
    name: "Wei Zhang",
    initials: "WZ",
    role: "Fullstack Engineer",
    avatarColor: "oklch(0.46 0.10 205)",
    assignedIssues: 8,
    capacity: 34,
  },
  {
    id: "m2",
    name: "Sara Chen",
    initials: "SC",
    role: "Frontend Engineer",
    avatarColor: "oklch(0.62 0.18 185)",
    assignedIssues: 6,
    capacity: 28,
  },
  {
    id: "m3",
    name: "Omar Hassan",
    initials: "OH",
    role: "Backend Engineer",
    avatarColor: "oklch(0.60 0.16 45)",
    assignedIssues: 10,
    capacity: 40,
  },
  {
    id: "m4",
    name: "Lena Park",
    initials: "LP",
    role: "Product Manager",
    avatarColor: "oklch(0.65 0.20 340)",
    assignedIssues: 4,
    capacity: 20,
  },
  {
    id: "m5",
    name: "Marcus Reid",
    initials: "MR",
    role: "DevOps Engineer",
    avatarColor: "oklch(0.58 0.14 120)",
    assignedIssues: 5,
    capacity: 24,
  },
  {
    id: "m6",
    name: "Priya Sharma",
    initials: "PS",
    role: "QA Engineer",
    avatarColor: "oklch(0.63 0.19 20)",
    assignedIssues: 7,
    capacity: 30,
  },
];

// ─── Projects ─────────────────────────────────────────────────────────────────

export const PROJECTS: Project[] = [
  {
    id: "p1",
    name: "Orbit Core",
    slug: "orbit-core",
    identifier: "VLC",
    color: "oklch(0.46 0.10 205)",
    issueCount: 148,
    completedIssues: 92,
    openIssues: 56,
    lead: "m1",
  },
  {
    id: "p2",
    name: "Mobile App",
    slug: "mobile-app",
    identifier: "MOB",
    color: "oklch(0.62 0.18 185)",
    issueCount: 74,
    completedIssues: 41,
    openIssues: 33,
    lead: "m2",
  },
  {
    id: "p3",
    name: "API v2",
    slug: "api-v2",
    identifier: "API",
    color: "oklch(0.60 0.16 45)",
    issueCount: 93,
    completedIssues: 67,
    openIssues: 26,
    lead: "m3",
  },
  {
    id: "p4",
    name: "Docs Site",
    slug: "docs-site",
    identifier: "DOC",
    color: "oklch(0.65 0.14 140)",
    issueCount: 32,
    completedIssues: 28,
    openIssues: 4,
    lead: "m4",
  },
];

// ─── Issues ───────────────────────────────────────────────────────────────────

export const ISSUES: Issue[] = [
  // In Progress
  {
    id: "i1",
    identifier: "ORB-241",
    title: "Implement real-time presence indicators on kanban board",
    status: "in-progress",
    priority: "urgent",
    projectId: "p1",
    assigneeId: "m1",
    labels: ["feature", "realtime"],
    storyPoints: 8,
    createdAt: "2026-05-10",
    updatedAt: "2026-05-19",
    dueDate: "2026-05-22",
    description:
      "Show live cursors and avatar presence for team members currently viewing the same board. Implement via WebSocket broadcast with graceful degradation to polling.",
  },
  {
    id: "i2",
    identifier: "ORB-238",
    title: "Fix drag-and-drop on touch devices (iOS Safari regression)",
    status: "in-progress",
    priority: "urgent",
    projectId: "p1",
    assigneeId: "m2",
    labels: ["bug", "mobile"],
    storyPoints: 5,
    createdAt: "2026-05-14",
    updatedAt: "2026-05-19",
    dueDate: "2026-05-21",
    description:
      "Touch-based drag-and-drop stopped working in iOS Safari 17.4 after the pointer events refactor. Affects kanban, backlog, and timeline reordering.",
  },
  {
    id: "i3",
    identifier: "API-89",
    title: "Rate limiting for public API endpoints",
    status: "in-progress",
    priority: "high",
    projectId: "p3",
    assigneeId: "m3",
    labels: ["security", "api"],
    storyPoints: 5,
    createdAt: "2026-05-12",
    updatedAt: "2026-05-18",
    dueDate: "2026-05-23",
  },
  {
    id: "i4",
    identifier: "MOB-42",
    title: "Offline mode: queue mutations when network is unavailable",
    status: "in-progress",
    priority: "high",
    projectId: "p2",
    assigneeId: "m2",
    labels: ["feature", "offline"],
    storyPoints: 13,
    createdAt: "2026-05-08",
    updatedAt: "2026-05-17",
    dueDate: "2026-05-30",
  },

  // In Review
  {
    id: "i5",
    identifier: "ORB-239",
    title: "Timeline view: add dependency arrows between tasks",
    status: "in-review",
    priority: "high",
    projectId: "p1",
    assigneeId: "m1",
    labels: ["feature", "timeline"],
    storyPoints: 8,
    createdAt: "2026-05-06",
    updatedAt: "2026-05-18",
    dueDate: "2026-05-20",
  },
  {
    id: "i6",
    identifier: "API-87",
    title: "Webhook delivery with retry backoff",
    status: "in-review",
    priority: "medium",
    projectId: "p3",
    assigneeId: "m3",
    labels: ["feature", "webhooks"],
    storyPoints: 5,
    createdAt: "2026-05-11",
    updatedAt: "2026-05-17",
    dueDate: null,
  },

  // Todo
  {
    id: "i7",
    identifier: "ORB-242",
    title: "Sprint velocity chart: add rolling 8-sprint average trendline",
    status: "todo",
    priority: "medium",
    projectId: "p1",
    assigneeId: "m4",
    labels: ["analytics", "sprint"],
    storyPoints: 3,
    createdAt: "2026-05-15",
    updatedAt: "2026-05-15",
    dueDate: null,
  },
  {
    id: "i8",
    identifier: "ORB-243",
    title: "Notification digest: daily summary email",
    status: "todo",
    priority: "medium",
    projectId: "p1",
    assigneeId: null,
    labels: ["notifications"],
    storyPoints: 3,
    createdAt: "2026-05-15",
    updatedAt: "2026-05-15",
    dueDate: null,
  },
  {
    id: "i9",
    identifier: "API-90",
    title: "GraphQL subscriptions for issue events",
    status: "todo",
    priority: "low",
    projectId: "p3",
    assigneeId: "m3",
    labels: ["api", "graphql"],
    storyPoints: 8,
    createdAt: "2026-05-16",
    updatedAt: "2026-05-16",
    dueDate: null,
  },
  {
    id: "i10",
    identifier: "MOB-45",
    title: "Push notification deep links to specific issues",
    status: "todo",
    priority: "medium",
    projectId: "p2",
    assigneeId: "m2",
    labels: ["mobile", "notifications"],
    storyPoints: 3,
    createdAt: "2026-05-17",
    updatedAt: "2026-05-17",
    dueDate: null,
  },

  // Backlog
  {
    id: "i11",
    identifier: "ORB-230",
    title: "Custom fields on issues (number, date, select)",
    status: "backlog",
    priority: "medium",
    projectId: "p1",
    assigneeId: null,
    labels: ["feature", "customisation"],
    storyPoints: 13,
    createdAt: "2026-04-28",
    updatedAt: "2026-04-28",
    dueDate: null,
  },
  {
    id: "i12",
    identifier: "ORB-231",
    title: "AI-powered issue triage: suggest priority based on title",
    status: "backlog",
    priority: "low",
    projectId: "p1",
    assigneeId: null,
    labels: ["ai", "feature"],
    storyPoints: 8,
    createdAt: "2026-04-29",
    updatedAt: "2026-04-29",
    dueDate: null,
  },
  {
    id: "i13",
    identifier: "DOC-18",
    title: "API reference: add OpenAPI spec download",
    status: "backlog",
    priority: "low",
    projectId: "p4",
    assigneeId: "m4",
    labels: ["docs", "api"],
    storyPoints: 2,
    createdAt: "2026-05-01",
    updatedAt: "2026-05-01",
    dueDate: null,
  },

  // Done
  {
    id: "i14",
    identifier: "ORB-236",
    title: "Keyboard shortcut system: global hotkeys for common actions",
    status: "done",
    priority: "medium",
    projectId: "p1",
    assigneeId: "m1",
    labels: ["ux", "keyboard"],
    storyPoints: 5,
    createdAt: "2026-05-02",
    updatedAt: "2026-05-14",
    dueDate: null,
  },
  {
    id: "i15",
    identifier: "ORB-237",
    title: "Bulk status update from issue list",
    status: "done",
    priority: "high",
    projectId: "p1",
    assigneeId: "m2",
    labels: ["ux"],
    storyPoints: 3,
    createdAt: "2026-05-03",
    updatedAt: "2026-05-13",
    dueDate: null,
  },
  {
    id: "i16",
    identifier: "API-85",
    title: "OAuth 2.0 PKCE flow for third-party integrations",
    status: "done",
    priority: "high",
    projectId: "p3",
    assigneeId: "m3",
    labels: ["auth", "api"],
    storyPoints: 8,
    createdAt: "2026-05-01",
    updatedAt: "2026-05-12",
    dueDate: null,
  },
  {
    id: "i17",
    identifier: "MOB-38",
    title: "Dark mode support on iOS and Android",
    status: "done",
    priority: "medium",
    projectId: "p2",
    assigneeId: "m2",
    labels: ["mobile", "ui"],
    storyPoints: 5,
    createdAt: "2026-04-28",
    updatedAt: "2026-05-10",
    dueDate: null,
  },
];

// ─── Current sprint ───────────────────────────────────────────────────────────

export const CURRENT_SPRINT: Sprint = {
  id: "s8",
  name: "Sprint 8",
  startDate: "2026-05-12",
  endDate: "2026-05-23",
  totalPoints: 58,
  completedPoints: 21,
  issueIds: ["i1", "i2", "i3", "i4", "i5", "i6", "i7", "i8", "i14", "i15", "i16", "i17"],
};

// ─── Sprint KPI summary ───────────────────────────────────────────────────────

export const SPRINT_KPIS = {
  openIssues: ISSUES.filter((i) =>
    ["todo", "in-progress", "in-review", "backlog"].includes(i.status)
  ).length,
  inProgress: ISSUES.filter((i) => i.status === "in-progress").length,
  completedThisSprint: ISSUES.filter((i) => i.status === "done").length,
  velocityPoints: CURRENT_SPRINT.completedPoints,
  sprintProgress: Math.round(
    (CURRENT_SPRINT.completedPoints / CURRENT_SPRINT.totalPoints) * 100
  ),
};

// ─── Activity feed ────────────────────────────────────────────────────────────

export const ACTIVITY: ActivityEvent[] = [
  {
    id: "a1",
    type: "status",
    issueId: "i5",
    issueIdentifier: "ORB-239",
    issueTitle: "Timeline view: add dependency arrows",
    actorId: "m1",
    message: "moved to In Review",
    timestamp: "2026-05-19T14:32:00Z",
  },
  {
    id: "a2",
    type: "comment",
    issueId: "i1",
    issueIdentifier: "ORB-241",
    issueTitle: "Real-time presence indicators",
    actorId: "m2",
    message: "left a comment",
    timestamp: "2026-05-19T13:15:00Z",
  },
  {
    id: "a3",
    type: "status",
    issueId: "i16",
    issueIdentifier: "API-85",
    issueTitle: "OAuth 2.0 PKCE flow",
    actorId: "m3",
    message: "marked as Done",
    timestamp: "2026-05-19T11:04:00Z",
  },
  {
    id: "a4",
    type: "assigned",
    issueId: "i7",
    issueIdentifier: "ORB-242",
    issueTitle: "Velocity chart trendline",
    actorId: "m4",
    message: "assigned to Lena Park",
    timestamp: "2026-05-19T09:50:00Z",
  },
  {
    id: "a5",
    type: "created",
    issueId: "i10",
    issueIdentifier: "MOB-45",
    issueTitle: "Push notification deep links",
    actorId: "m2",
    message: "created",
    timestamp: "2026-05-18T16:22:00Z",
  },
  {
    id: "a6",
    type: "label",
    issueId: "i3",
    issueIdentifier: "API-89",
    issueTitle: "Rate limiting for public API",
    actorId: "m3",
    message: "added label 'security'",
    timestamp: "2026-05-18T14:05:00Z",
  },
];

// ─── Timeline tasks (Gantt demo data) ────────────────────────────────────────

export interface TimelineTask {
  id: string;
  identifier: string;
  title: string;
  assigneeId: string;
  startDate: string;
  endDate: string;
  status: Status;
  priority: Priority;
  dependsOn: string[];
  row: number;
}

export const TIMELINE_TASKS: TimelineTask[] = [
  {
    id: "t1",
    identifier: "ORB-236",
    title: "Keyboard shortcuts",
    assigneeId: "m1",
    startDate: "2026-05-02",
    endDate: "2026-05-14",
    status: "done",
    priority: "medium",
    dependsOn: [],
    row: 0,
  },
  {
    id: "t2",
    identifier: "ORB-237",
    title: "Bulk status update",
    assigneeId: "m2",
    startDate: "2026-05-03",
    endDate: "2026-05-13",
    status: "done",
    priority: "high",
    dependsOn: [],
    row: 1,
  },
  {
    id: "t3",
    identifier: "ORB-238",
    title: "iOS Safari drag fix",
    assigneeId: "m2",
    startDate: "2026-05-14",
    endDate: "2026-05-21",
    status: "in-progress",
    priority: "urgent",
    dependsOn: ["t2"],
    row: 1,
  },
  {
    id: "t4",
    identifier: "ORB-239",
    title: "Timeline dependency arrows",
    assigneeId: "m1",
    startDate: "2026-05-06",
    endDate: "2026-05-20",
    status: "in-review",
    priority: "high",
    dependsOn: ["t1"],
    row: 0,
  },
  {
    id: "t5",
    identifier: "ORB-241",
    title: "Realtime presence",
    assigneeId: "m1",
    startDate: "2026-05-10",
    endDate: "2026-05-22",
    status: "in-progress",
    priority: "urgent",
    dependsOn: ["t4"],
    row: 2,
  },
  {
    id: "t6",
    identifier: "API-85",
    title: "OAuth PKCE flow",
    assigneeId: "m3",
    startDate: "2026-05-01",
    endDate: "2026-05-12",
    status: "done",
    priority: "high",
    dependsOn: [],
    row: 3,
  },
  {
    id: "t7",
    identifier: "API-89",
    title: "Rate limiting",
    assigneeId: "m3",
    startDate: "2026-05-12",
    endDate: "2026-05-23",
    status: "in-progress",
    priority: "high",
    dependsOn: ["t6"],
    row: 3,
  },
  {
    id: "t8",
    identifier: "MOB-42",
    title: "Offline queue mutations",
    assigneeId: "m2",
    startDate: "2026-05-08",
    endDate: "2026-05-30",
    status: "in-progress",
    priority: "high",
    dependsOn: [],
    row: 4,
  },
];
