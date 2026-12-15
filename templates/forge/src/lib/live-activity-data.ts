/* DEMO_CONTENT
 * Forge — LiveActivityRail event pool.
 *
 * Domain-tailored for a DevTools / CI / build platform: PR merges, build
 * status, deploy events, test failures, code review requests, container
 * health, coverage trends, migration applies, lint cleanliness, secret
 * rotation, vuln scans, workflow pauses. Swap in your real CI/CD
 * telemetry before publishing.
 *
 * Icons are referenced by string identifier (`iconName`) — see the
 * `ICON_MAP` export in `src/components/ui/live-activity-rail.tsx` for
 * the available keys. Keeping events serializable lets a Server
 * Component fetch / shape the pool and hand it straight to the Client
 * Component rail.
 *
 * Keep at least 12+ entries so the rail's rolling cursor cycles through
 * a meaningful window before repeating. */

import type { ActivityEvent } from "@/components/ui/live-activity-rail";

export const LIVE_ACTIVITY_EVENTS: ReadonlyArray<ActivityEvent> = [
  {
    id: "pr-merged",
    iconName: "check-circle",
    title: "PR merged",
    meta: "feat/auth-v2 · main",
    badge: "+1240/-340",
    badgeTone: "success",
  },
  {
    id: "build-passed",
    iconName: "zap",
    title: "Build passed",
    meta: "ci-main · 1m 42s",
    badge: "fast",
    badgeTone: "info",
  },
  {
    id: "deploy-prod",
    iconName: "arrow-up-right",
    title: "Deployed to production",
    meta: "v2.4.1 · canary 5%",
    badge: "live",
    badgeTone: "success",
  },
  {
    id: "test-failed",
    iconName: "triangle-alert",
    title: "Tests failed",
    meta: "ui-tests · 3 failing",
    badge: "fail",
    badgeTone: "error",
  },
  {
    id: "review-requested",
    iconName: "user-plus",
    title: "Review requested",
    meta: "fix/oauth · 12 files",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "container-up",
    iconName: "circle-dot",
    title: "Container started",
    meta: "api-worker-3 · healthy",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "coverage-up",
    iconName: "arrow-up-right",
    title: "Coverage improved",
    meta: "main · 84.2% (+1.4)",
    badge: "+1.4",
    badgeTone: "success",
  },
  {
    id: "migration-applied",
    iconName: "check-circle",
    title: "Migration applied",
    meta: "0042_users.sql",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "linter-clean",
    iconName: "check-circle",
    title: "Lint passed",
    meta: "all packages · 0 errors",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "secret-rotated",
    iconName: "activity",
    title: "Secret rotated",
    meta: "stripe-key · auto",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "vuln-detected",
    iconName: "bell",
    title: "Vulnerability detected",
    meta: "lodash · CVE-2024-…",
    badge: "high",
    badgeTone: "warning",
  },
  {
    id: "workflow-paused",
    iconName: "triangle-alert",
    title: "Workflow paused",
    meta: "deploy-staging · manual",
    badge: "hold",
    badgeTone: "warning",
  },
];
