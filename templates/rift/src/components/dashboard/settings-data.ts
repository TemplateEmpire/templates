/* DEMO_CONTENT
 * Settings tabs, integrations, notification preferences, invoices, and
 * audit-log entries used by the Rift Gaming/Esports dashboard. All
 * values are placeholders — replace with real data before shipping.
 * See CUSTOMIZATION.md for the full rebrand checklist.
 */
import {
  User, CreditCard, Shield, Bell, Plug,
  MessageSquare, Globe, Webhook, ExternalLink,
} from "lucide-react";

export const TABS = [
  { id: "profile",       label: "Profile",       icon: User },
  { id: "billing",       label: "Billing",       icon: CreditCard },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "integrations",  label: "Integrations",  icon: Plug },
  { id: "security",      label: "Security",      icon: Shield },
] as const;

export type TabId = (typeof TABS)[number]["id"];

/* Gaming/esports integration list. Developer should replace
 * labels with the real platforms they integrate with — Discord, Twitch,
 * YouTube and webhook-based caster tooling are the canonical four for a
 * tournament platform but the kit ships logos + descriptions vendor-
 * neutral so the developer's actual integration list can be slotted in
 * without re-using trademarked third-party brand assets. */
export const INTEGRATIONS = [
  { id: "discord",  name: "Discord",      desc: "Player profiles, roster invites, and tournament announcements",          icon: MessageSquare, connected: true,  color: "var(--brand-accent)" },
  { id: "twitch",   name: "Twitch",       desc: "Embed live streams + viewer counts on tournament pages",                  icon: Globe,         connected: true,  color: "var(--brand-accent)" },
  { id: "webhooks", name: "Webhooks",     desc: "Stream match events to OBS, scoreboard graphics, or your CMS",            icon: Webhook,       connected: false, color: "var(--brand-accent)" },
  { id: "youtube",  name: "YouTube Live", desc: "Embed YouTube streams + VOD archive on tournament pages",                 icon: ExternalLink,  connected: false, color: "var(--brand-accent)" },
];

export const NOTIFICATION_PREFS = [
  { id: "email_digest",    channel: "email", label: "Weekly digest",   desc: "Tournaments running, top movers, scheduled finals",         enabled: true  },
  { id: "email_billing",   channel: "email", label: "Billing alerts",  desc: "Payment due, failed, or plan changes",                      enabled: true  },
  { id: "email_security",  channel: "email", label: "Security events", desc: "New sign-ins, API key creation, role changes",              enabled: true  },
  { id: "push_match_live", channel: "push",  label: "Match starting",  desc: "Alert when one of your tournaments has a live match",       enabled: true  },
  { id: "push_dispute",    channel: "push",  label: "Match disputes",  desc: "Notify when a player files a dispute on your tournament",   enabled: true  },
  { id: "push_roster",     channel: "push",  label: "Roster invites",  desc: "When a teammate adds or removes you from a roster",         enabled: false },
];

export const INVOICES = [
  { date: "Apr 1, 2026", amount: "$49.00", status: "Upcoming" },
  { date: "Mar 1, 2026", amount: "$49.00", status: "Paid" },
  { date: "Feb 1, 2026", amount: "$49.00", status: "Paid" },
  { date: "Jan 1, 2026", amount: "$49.00", status: "Paid" },
];

export const AUDIT_LOGS = [
  { id: 1, action: "Tournament Created",  detail: "Spring Cup Open published to public bracket page", time: "5 min ago",  type: "tournament" },
  { id: 2, action: "Login",               detail: "New sign-in from Chrome · macOS",            time: "2h ago",     type: "login"      },
  { id: 3, action: "Roster Member Added", detail: "cypher@example.com invited to Apex Riders",        time: "Yesterday",  type: "team"       },
  { id: 4, action: "Password Changed",    detail: "Password updated successfully",                    time: "3 days ago", type: "security"   },
  { id: 5, action: "API Key Revoked",     detail: "Old staging key revoked",                          time: "5 days ago", type: "key"        },
  { id: 6, action: "Plan Upgraded",       detail: "Community → Organiser plan upgrade",          time: "Mar 28",     type: "billing"    },
];
