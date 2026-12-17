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

// Generic integration placeholders. When a developer wires real integrations
// they should replace these with the actual vendor names + the brand colours
// those vendors mandate.
export const INTEGRATIONS = [
  { id: "calendar-sync", name: "Calendar sync", desc: "Sync court dates and deadlines to your external calendar", icon: Globe, connected: true, color: "var(--brand-accent)" },
  { id: "efiling", name: "E-filing portal", desc: "Submit court documents directly from your practice management portal", icon: ExternalLink, connected: true, color: "var(--brand-accent)" },
  { id: "automation", name: "Workflow automation", desc: "Trigger actions on matter status changes", icon: Webhook, connected: false, color: "var(--brand-accent)" },
  { id: "chat", name: "Team messaging", desc: "Send matter and deadline alerts to your team", icon: MessageSquare, connected: false, color: "var(--brand-accent)" },
];

export const NOTIFICATION_PREFS = [
  { id: "email_deadline", channel: "email", label: "Deadline reminders", desc: "7-day and 48-hour advance notice for all deadlines", enabled: true },
  { id: "email_invoice", channel: "email", label: "Invoice status", desc: "When invoices are viewed, paid, or become overdue", enabled: true },
  { id: "email_security", channel: "email", label: "Security events", desc: "New logins and role changes", enabled: true },
  { id: "push_deadline", channel: "push", label: "Urgent deadlines", desc: "Push alert when a deadline is under 48 hours", enabled: true },
  { id: "push_matter", channel: "push", label: "Matter updates", desc: "When a matter status changes or a document is uploaded", enabled: false },
  { id: "push_team", channel: "push", label: "Team activity", desc: "When a teammate logs time or uploads a document", enabled: false },
];

export const INVOICES = [
  { date: "May 1, 2026", amount: "$149.00", status: "Upcoming" },
  { date: "Apr 1, 2026", amount: "$149.00", status: "Paid" },
  { date: "Mar 1, 2026", amount: "$149.00", status: "Paid" },
  { date: "Feb 1, 2026", amount: "$149.00", status: "Paid" },
];

export const AUDIT_LOGS = [
  { id: 1, action: "Matter Opened", detail: "GV-2026-0124: Harrison v. Meridian Corp", time: "2h ago", type: "team" },
  { id: 2, action: "Login", detail: "New sign-in from Chrome \u00b7 macOS", time: "3h ago", type: "login" },
  { id: 3, action: "Team Member Invited", detail: "j.okafor@example.com invited as Associate", time: "Yesterday", type: "team" },
  { id: 4, action: "Invoice Sent", detail: "INV-2026-0042: $12,800", time: "2 days ago", type: "billing" },
  { id: 5, action: "Password Changed", detail: "Password updated successfully", time: "3 days ago", type: "security" },
  { id: 6, action: "Plan Upgraded", detail: "Solo \u2192 Firm plan upgrade", time: "Mar 1, 2026", type: "billing" },
];
