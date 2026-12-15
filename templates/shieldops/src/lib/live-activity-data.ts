/* DEMO_CONTENT
 * ShieldOps — LiveActivityRail event pool.
 *
 * Domain-tailored for a cybersecurity / threat-ops console: blocked
 * threats, quarantined malware, IOC feed updates, patch applies, alert
 * triage, vulnerability scans, MFA enrolment, firewall rules, incidents,
 * credential exposure, compliance checks, agent deployment. Swap in your
 * real SOC telemetry before publishing.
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
    id: "threat-blocked",
    iconName: "check-circle",
    title: "Threat blocked",
    meta: "203.0.113.42 · brute-force",
    badge: "blocked",
    badgeTone: "success",
  },
  {
    id: "malware-quarantined",
    iconName: "triangle-alert",
    title: "Malware quarantined",
    meta: "trojan.win32.agent",
    badge: "qx-09",
    badgeTone: "error",
  },
  {
    id: "ioc-feed",
    iconName: "circle-dot",
    title: "IOC feed updated",
    meta: "MISP · 1,284 indicators",
    badge: "+184",
    badgeTone: "info",
  },
  {
    id: "patch-applied",
    iconName: "check-circle",
    title: "Patch applied",
    meta: "CVE-2024-3094 · 12 hosts",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "alert-triaged",
    iconName: "bell",
    title: "Alert triaged",
    meta: "phishing email · low conf",
    badge: "low",
    badgeTone: "info",
  },
  {
    id: "scan-complete",
    iconName: "check-circle",
    title: "Scan complete",
    meta: "vulnerability scan · 0 critical",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "mfa-enrolled",
    iconName: "user-plus",
    title: "MFA enrolled",
    meta: "j.okafor@example.com",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "firewall-rule",
    iconName: "activity",
    title: "Firewall rule added",
    meta: "block egress 198.51.100.0/24",
    badge: "-",
    badgeTone: "neutral",
  },
  {
    id: "incident-opened",
    iconName: "triangle-alert",
    title: "Incident opened",
    meta: "INC-2429 · suspicious login",
    badge: "p2",
    badgeTone: "warning",
  },
  {
    id: "cred-exposed",
    iconName: "bell",
    title: "Credential exposed",
    meta: "haveibeenpwned · 14 hashes",
    badge: "exposed",
    badgeTone: "error",
  },
  {
    id: "compliance-check",
    iconName: "circle-dot",
    title: "Compliance check",
    meta: "SOC2 · 23/24 controls",
    badge: "23/24",
    badgeTone: "info",
  },
  {
    id: "agent-deployed",
    iconName: "zap",
    title: "Agent deployed",
    meta: "endpoint-fleet-east · 412",
    badge: "+412",
    badgeTone: "success",
  },
];
