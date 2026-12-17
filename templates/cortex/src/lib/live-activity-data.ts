/*
 * DEMO_CONTENT
 * Cortex LiveActivityRail event pool — AI-agent / agentic workflow surface.
 * Events cover the rhythm of an agent fleet: agents completing tasks, tool
 * calls, handoffs between specialised agents, escalations to humans, queued
 * tasks, token-budget alerts, workflow builds, deployments, failure recovery,
 * memory updates, output flags, cost savings from model routing.
 *
 * `ActivityEvent[]` referencing icons by `iconName` so the pool can be passed
 * from a Server Component to the Client Component rail without the React-element
 * pitfall.
 *
 * Developers replace the entries here with their real agent-runtime feed
 * (LangSmith, AgentOps, Helicone, custom telemetry). Keep 12+ entries so the
 * rolling cursor cycles through a meaningful window before repeating.
 */

import type { ActivityEvent } from "@/components/ui/live-activity-rail";

export const LIVE_ACTIVITY_EVENTS: ReadonlyArray<ActivityEvent> = [
  {
    id: "agent-completed",
    iconName: "check-circle",
    title: "Agent completed",
    meta: "research-bot · 14 steps",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "tool-called",
    iconName: "zap",
    title: "Tool called",
    meta: "web_search · 8.2s",
    badge: "Done",
    badgeTone: "neutral",
  },
  {
    id: "handoff-triggered",
    iconName: "arrow-up-right",
    title: "Handoff triggered",
    meta: "router → finance-agent",
    badge: "Routed",
    badgeTone: "info",
  },
  {
    id: "escalation-raised",
    iconName: "triangle-alert",
    title: "Escalation raised",
    meta: "agent stuck · human review",
    badge: "esc",
    badgeTone: "warning",
  },
  {
    id: "task-queued",
    iconName: "circle-dot",
    title: "Task queued",
    meta: "marketing-research · 4 in queue",
    badge: "+1",
    badgeTone: "info",
  },
  {
    id: "token-budget",
    iconName: "bell",
    title: "Token budget hit",
    meta: "session-2940 · 80%",
    badge: "high",
    badgeTone: "warning",
  },
  {
    id: "workflow-built",
    iconName: "check-circle",
    title: "Workflow built",
    meta: "lead-qualification · 6 nodes",
    badge: "+1",
    badgeTone: "success",
  },
  {
    id: "agent-deployed",
    iconName: "zap",
    title: "Agent deployed",
    meta: "support-tier-1 · v1.2.0",
    badge: "live",
    badgeTone: "success",
  },
  {
    id: "failure-recovered",
    iconName: "check-circle",
    title: "Failure recovered",
    meta: "retry succeeded · attempt 2",
    badge: "ok",
    badgeTone: "success",
  },
  {
    id: "memory-updated",
    iconName: "activity",
    title: "Memory updated",
    meta: "agent-helena · +14 facts",
    badge: "+14",
    badgeTone: "info",
  },
  {
    id: "output-flagged",
    iconName: "triangle-alert",
    title: "Output flagged",
    meta: "potential hallucination",
    badge: "review",
    badgeTone: "warning",
  },
  {
    id: "cost-savings",
    iconName: "arrow-up-right",
    title: "Cost savings",
    meta: "Cortex Pro → Cortex Fast · -$8/day",
    badge: "-$8",
    badgeTone: "success",
  },
];
