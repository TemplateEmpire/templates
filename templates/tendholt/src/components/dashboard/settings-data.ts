/* DEMO_CONTENT
 * Sample tabs, integrations list, notification preferences, invoices, and
 * audit-log entries used by the Settings dashboard pages. All values are
 * placeholders — replace with your real catalogue before shipping.
 * See CUSTOMIZATION.md for the full rebrand checklist.
 */
import {
  Briefcase, CreditCard, Shield, Bell, Plug,
  Clock, Users, CreditCard as StripeIcon, Calendar, MessageSquare, Webhook,
} from "lucide-react";

export const TABS = [
  { id: "business", label: "Business", icon: Briefcase },
  { id: "hours", label: "Hours", icon: Clock },
  { id: "staff", label: "Staff", icon: Users },
  { id: "billing", label: "Billing", icon: CreditCard },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "integrations", label: "Integrations", icon: Plug },
  { id: "security", label: "Security", icon: Shield },
] as const;

export type TabId = (typeof TABS)[number]["id"];

export const INTEGRATIONS = [
  { id: "stripe", name: "Stripe", desc: "Accept card payments and collect deposits at booking", icon: StripeIcon, connected: true, color: "var(--brand-accent)" },
  { id: "google-cal", name: "Google Calendar", desc: "Two-way sync: bookings appear in your Google Calendar", icon: Calendar, connected: true, color: "var(--brand-accent)" },
  { id: "whatsapp", name: "WhatsApp Business", desc: "Send booking confirmations and reminders via WhatsApp", icon: MessageSquare, connected: false, color: "var(--brand-accent)" },
  { id: "zapier", name: "Zapier", desc: "Connect Tendholt to other apps and automate workflows", icon: Webhook, connected: false, color: "var(--brand-accent)" },
];

export const NOTIFICATION_PREFS = [
  { id: "email_new_booking", channel: "email", label: "New booking", desc: "Email when a client books an appointment", enabled: true },
  { id: "email_cancellation", channel: "email", label: "Cancellation", desc: "Email when a client cancels", enabled: true },
  { id: "email_payment", channel: "email", label: "Payment received", desc: "Email confirmation when a payment lands", enabled: true },
  { id: "email_billing", channel: "email", label: "Billing alerts", desc: "Subscription renewals and plan changes", enabled: true },
  { id: "sms_reminder", channel: "sms", label: "SMS reminders", desc: "Client SMS sent 24h before appointment (Pro+)", enabled: true },
  { id: "sms_new_review", channel: "sms", label: "New review alert", desc: "SMS when a new Google or Facebook review arrives", enabled: false },
];

export const INVOICES = [
  { date: "1 Jun 2026", amount: "£29.00", status: "Upcoming" },
  { date: "1 May 2026", amount: "£29.00", status: "Paid" },
  { date: "1 Apr 2026", amount: "£29.00", status: "Paid" },
  { date: "1 Mar 2026", amount: "£29.00", status: "Paid" },
];

export const AUDIT_LOGS = [
  { id: 1, action: "API Key Created", detail: "Production key created", time: "5 min ago", type: "key" },
  { id: 2, action: "Login", detail: "New sign-in from Chrome \u00b7 macOS", time: "2h ago", type: "login" },
  { id: 3, action: "Team Member Invited", detail: "taylor@example.com invited as Editor", time: "Yesterday", type: "team" },
  { id: 4, action: "Password Changed", detail: "Password updated successfully", time: "3 days ago", type: "security" },
  { id: 5, action: "API Key Revoked", detail: "Old staging key revoked", time: "5 days ago", type: "key" },
  { id: 6, action: "Plan Upgraded", detail: "Starter \u2192 Pro plan upgrade", time: "Jan 28", type: "billing" },
];
