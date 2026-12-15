/* DEMO_CONTENT
 * Sample tabs, integrations list, notification preferences, invoices, and
 * audit-log entries used by the Settings dashboard pages. All values are
 * placeholders — replace with your real catalogue before shipping.
 * See CUSTOMIZATION.md for the full rebrand checklist.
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

// Generic integration placeholders — this list is vendor-neutral so you
// can add the integrations you need without using trademarked third-party names. When a developer wires real
// integrations they should replace these with the actual vendor names + the
// brand colours those vendors mandate.
export const INTEGRATIONS = [
  { id: "chat", name: "Chat platform", desc: "Get alerts when documents finish embedding", icon: MessageSquare, connected: true, color: "var(--brand-accent)" },
  { id: "repo-sync", name: "Repo sync", desc: "Sync docs from repositories automatically", icon: Globe, connected: true, color: "var(--brand-accent)" },
  { id: "automation", name: "Automation", desc: "Connect to thousands of apps with workflows", icon: Webhook, connected: false, color: "var(--brand-accent)" },
  { id: "docs-sync", name: "Docs sync", desc: "Import pages and databases as RAG sources", icon: ExternalLink, connected: false, color: "var(--brand-accent)" },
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
  { id: 2, action: "Login", detail: "New sign-in from Chrome \u00b7 macOS", time: "2h ago", type: "login" },
  { id: 3, action: "Team Member Invited", detail: "taylor@example.com invited as Editor", time: "Yesterday", type: "team" },
  { id: 4, action: "Password Changed", detail: "Password updated successfully", time: "3 days ago", type: "security" },
  { id: 5, action: "API Key Revoked", detail: "Old staging key revoked", time: "5 days ago", type: "key" },
  { id: 6, action: "Plan Upgraded", detail: "Starter \u2192 Pro plan upgrade", time: "Jan 28", type: "billing" },
];
