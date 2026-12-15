/* DEMO_CONTENT */
/*
 * Demo seed data for the dashboard settings screens (profile, billing,
 * notifications, integrations, security). Every row, including the audit-log
 * email addresses, is synthetic. Replace with your real settings source.
 */
import {
  User, CreditCard, Shield, Bell, Plug,
  MessageSquare, Globe, Webhook, ExternalLink,
} from "lucide-react";

export const TABS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "integrations", label: "Integrations", icon: Plug },
  { id: "security", label: "Security", icon: Shield },
] as const;

export type TabId = (typeof TABS)[number]["id"];

// Demo integrations use neutral provider names and semantic tokens. Replace
// these with your real integration catalogue before publishing.
export const INTEGRATIONS = [
  { id: "pulse-chat", name: "Pulse", desc: "Get alerts when documents finish embedding", icon: MessageSquare, connected: false, color: "var(--brand-accent-text)" },
  { id: "forge-source-control", name: "Forge", desc: "Sync docs from repository-like workspaces automatically", icon: Globe, connected: false, color: "var(--severity-info)" },
  { id: "trail-automation", name: "Trail", desc: "Send events to workflow triggers and automations", icon: Webhook, connected: false, color: "var(--severity-warning)" },
  { id: "pages-knowledge-base", name: "Pages", desc: "Import pages and databases as RAG sources", icon: ExternalLink, connected: false, color: "var(--text-secondary)" },
];

export const NOTIFICATION_PREFS = [
  { id: "email_weekly", channel: "email", label: "Weekly digest", desc: "Summary of usage and team activity", enabled: true },
  { id: "email_billing", channel: "email", label: "Billing alerts", desc: "Payment due, failed, or plan changes", enabled: true },
  { id: "email_security", channel: "email", label: "Security events", desc: "New logins, API key creation", enabled: true },
  { id: "push_usage", channel: "push", label: "Usage threshold", desc: "Alert when 80% of token quota is reached", enabled: true },
  { id: "push_embed", channel: "push", label: "Embedding complete", desc: "Notify when documents finish processing", enabled: false },
  { id: "push_team", channel: "push", label: "Team mentions", desc: "When a teammate mentions you in a prompt", enabled: false },
];

export const INVOICES = [
  { date: "Mar 1, 2025", amount: "$29.00", status: "Upcoming" },
  { date: "Feb 1, 2025", amount: "$29.00", status: "Paid" },
  { date: "Jan 1, 2025", amount: "$29.00", status: "Paid" },
  { date: "Dec 1, 2024", amount: "$29.00", status: "Paid" },
];

export const AUDIT_LOGS = [
  { id: 1, action: "API Key Created", detail: "Production key created", time: "5 min ago", type: "key" },
  { id: 2, action: "Login", detail: "New sign-in from desktop browser \u00b7 macOS", time: "2h ago", type: "login" },
  { id: 3, action: "Team Member Invited", detail: "demo.user.d@example.test invited as Editor", time: "Yesterday", type: "team" },
  { id: 4, action: "Password Changed", detail: "Password updated successfully", time: "3 days ago", type: "security" },
  { id: 5, action: "API Key Revoked", detail: "Old staging key revoked", time: "5 days ago", type: "key" },
  { id: 6, action: "Plan Upgraded", detail: "Starter \u2192 Pro plan upgrade", time: "Jan 28", type: "billing" },
];
