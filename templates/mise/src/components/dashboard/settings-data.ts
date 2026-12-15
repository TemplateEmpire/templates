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

// Generic integration placeholders — replace with your actual POS, reservation,
// and accounting integrations before publishing. Use your vendors' brand colours
// and names as they mandate.
export const INTEGRATIONS = [
  { id: "pos", name: "POS system", desc: "Sync tickets, menu items, and stock levels in real time", icon: MessageSquare, connected: true, color: "var(--brand-accent)" },
  { id: "reservations", name: "Reservation platform", desc: "Pull bookings from third-party reservation channels", icon: Globe, connected: true, color: "var(--brand-accent)" },
  { id: "automation", name: "Workflow automation", desc: "Trigger shift reminders, low-stock alerts, and supplier reorders", icon: Webhook, connected: false, color: "var(--brand-accent)" },
  { id: "accounting", name: "Accounting software", desc: "Push daily revenue and cost-of-goods to your books automatically", icon: ExternalLink, connected: false, color: "var(--brand-accent)" },
];

export const NOTIFICATION_PREFS = [
  { id: "email_weekly", channel: "email", label: "Weekly digest", desc: "Summary of covers, revenue, and waste for the week", enabled: true },
  { id: "email_billing", channel: "email", label: "Billing alerts", desc: "Payment due, failed, or plan changes", enabled: true },
  { id: "email_security", channel: "email", label: "Security events", desc: "New logins and account changes", enabled: true },
  { id: "push_inventory", channel: "push", label: "Inventory below par", desc: "Alert when a stock item drops below its par level", enabled: true },
  { id: "push_reservation", channel: "push", label: "New reservation received", desc: "Instant notification when a booking is confirmed", enabled: false },
  { id: "push_shift", channel: "push", label: "Shift swap requested", desc: "When a staff member requests a shift swap for approval", enabled: false },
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
