"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Settings, User, Bell, Shield, Globe, Trash2 } from "lucide-react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

type Section = "profile" | "notifications" | "security" | "integrations" | "danger";

const SECTIONS = [
  { id: "profile"       as Section, icon: User,    label: "Profile"        },
  { id: "notifications" as Section, icon: Bell,    label: "Notifications"  },
  { id: "security"      as Section, icon: Shield,  label: "Security"       },
  { id: "integrations"  as Section, icon: Globe,   label: "Integrations"   },
  { id: "danger"        as Section, icon: Trash2,  label: "Danger Zone"    },
] as const;

function Input({ label, defaultValue, type = "text" }: { label: string; defaultValue?: string; type?: string }) {
  const id = `settings-${label.toLowerCase().replace(/\s+/g, "-").replace(/[^a-z0-9-]/g, "")}`;
  return (
    <div>
      <label htmlFor={id} className="block text-xs font-medium mb-1.5">{label}</label>
      <input
        id={id}
        type={type}
        defaultValue={defaultValue}
        className="w-full rounded-lg border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-glow-strong)] transition-colors"
        suppressHydrationWarning
      />
    </div>
  );
}

function Toggle({ label, desc, defaultOn }: { label: string; desc: string; defaultOn?: boolean }) {
  const [on, setOn] = useState(defaultOn ?? false);
  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-border last:border-0">
      <div>
        <div className="text-sm font-medium">{label}</div>
        <div className="text-xs text-muted-foreground mt-0.5">{desc}</div>
      </div>
      <button onClick={() => setOn(!on)}
        role="switch"
        aria-checked={on}
        aria-label={label}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors shrink-0 ${on ? "bg-[var(--brand-accent)]" : "bg-muted/50"}`}
      >
        <span className={`inline-block h-4 w-4 rounded-full bg-background transition-transform ${on ? "translate-x-6" : "translate-x-1"}`} />
      </button>
    </div>
  );
}

export default function SettingsPage() {
  const [active, setActive] = useState<Section>("profile");
  // Motion's MotionConfig reducedMotion="user" skips opacity/transform tweens
  // but not layout (layoutId) animations — gate the tab indicator manually.
  const prefersReduced = useReducedMotion();

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold flex items-center gap-2">
          <Settings className="h-5 w-5 text-muted-foreground" />
          Settings
        </h1>
        <p className="text-sm text-muted-foreground mt-0.5">Manage your account and security preferences</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        {/* Left nav */}
        <nav role="tablist" aria-label="Settings sections" className="grid grid-cols-2 gap-1 lg:flex lg:flex-col">
          {SECTIONS.map((s) => (
            <button key={s.id} role="tab" aria-selected={active === s.id} onClick={() => setActive(s.id)}
              className={`relative flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm transition-colors duration-150 whitespace-nowrap ${
                active === s.id
                  ? "text-primary font-medium"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground"
              }`}
            >
              {active === s.id && (
                <motion.span
                  {...(prefersReduced ? {} : { layoutId: "settings-active" })}
                  className="absolute inset-0 rounded-lg bg-primary/10"
                  transition={prefersReduced ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
              {active === s.id && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 z-10 h-5 w-[3px] rounded-r-full bg-primary hidden lg:block" />
              )}
              <s.icon className="relative z-10 h-4 w-4 shrink-0" />
              <span className="relative z-10">{s.label}</span>
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="rounded-xl border border-border bg-card p-6 space-y-6 min-h-[400px]">
          {active === "profile" && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold border-b border-border pb-3">Profile Information</h2>
              <div className="flex items-center gap-4 pb-4">
                <div className="h-16 w-16 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-xl font-bold text-primary">JD</div>
                <div>
                  <button className="rounded-lg border border-border px-4 py-1.5 text-sm hover:bg-muted transition-colors">Change avatar</button>
                  <p className="text-xs text-muted-foreground mt-1">JPG, PNG up to 2MB</p>
                </div>
              </div>
              <div className="grid sm:grid-cols-2 gap-4">
                <Input label="First name" defaultValue="John" />
                <Input label="Last name" defaultValue="Doe" />
              </div>
              <Input label="Work email" defaultValue="you@company.com" type="email" />
              <Input label="Job title" defaultValue="Senior Security Analyst" />
              <div>
                <label className="block text-xs font-medium mb-1.5">Timezone</label>
                <select aria-label="Timezone" className="w-full rounded-lg border border-border bg-muted px-3.5 py-2.5 text-sm text-foreground focus:border-[var(--brand-accent)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)] focus:ring-offset-2 transition-colors">
                  <option className="bg-muted">UTC-8: Pacific Time</option>
                  <option className="bg-muted">UTC-5: Eastern Time</option>
                  <option className="bg-muted">UTC+0: UTC</option>
                  <option className="bg-muted">UTC+1: Central European</option>
                </select>
              </div>
              <button className="rounded-lg bg-[var(--brand-accent)] px-5 py-2 text-sm font-medium text-[var(--brand-accent-foreground)] hover:bg-[var(--brand-accent-hover)] transition-colors">Save changes</button>
            </div>
          )}

          {active === "notifications" && (
            <div className="space-y-2">
              <h2 className="text-base font-semibold border-b border-border pb-3 mb-2">Notification Preferences</h2>
              <Toggle label="Critical threat alerts"         desc="Immediate push + email for CRITICAL severity"     defaultOn={true}  />
              <Toggle label="High severity alerts"           desc="Email digest for HIGH severity threats"           defaultOn={true}  />
              <Toggle label="Compliance control failures"    desc="Alert when a compliance control drops to Fail"    defaultOn={true}  />
              <Toggle label="New IOC ingestion"              desc="Daily summary of new indicators of compromise"    defaultOn={false} />
              <Toggle label="Weekly security report"         desc="PDF report every Monday at 8am your timezone"    defaultOn={true}  />
              <Toggle label="Analyst assignment"             desc="Notify when an alert is assigned to you"         defaultOn={true}  />
              <Toggle label="Login from new device"          desc="Alert when your account logs in from a new IP"   defaultOn={true}  />
              <Toggle label="Product updates"                desc="Feature announcements and release notes"         defaultOn={false} />
            </div>
          )}

          {active === "security" && (
            <div className="space-y-5">
              <h2 className="text-base font-semibold border-b border-border pb-3">Security Settings</h2>
              <div className="rounded-xl border border-safe/20 bg-safe/5 p-4 flex items-start gap-3">
                <Shield className="h-5 w-5 text-safe shrink-0 mt-0.5" />
                <div>
                  <div className="text-sm font-semibold text-safe">MFA Enabled: Authenticator App</div>
                  <div className="text-xs text-muted-foreground mt-0.5">Your account is protected with TOTP two-factor authentication.</div>
                  <button className="inline-flex min-h-6 items-center px-2 py-1 text-xs text-info hover:underline mt-1">Change MFA method</button>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-3">Change password</h3>
                <div className="space-y-3 max-w-sm">
                  <Input label="Current password" type="password" />
                  <Input label="New password" type="password" />
                  <Input label="Confirm new password" type="password" />
                  <button className="rounded-lg border border-border px-5 py-2 text-sm font-medium hover:bg-muted transition-colors">Update password</button>
                </div>
              </div>
              <div>
                <h3 className="text-sm font-semibold mb-3">Active sessions</h3>
                <div className="space-y-2">
                  {[
                    { device: "Chrome on macOS",  ip: "82.31.44.9",  loc: "London, UK",  time: "Now: Current session" },
                    { device: "Safari on iPhone", ip: "82.31.44.9",  loc: "London, UK",  time: "2 hours ago" },
                    { device: "Firefox on Windows",ip: "10.0.1.5",  loc: "Office VPN",  time: "Yesterday" },
                  ].map((s) => (
                    <div key={s.time} className="flex items-center justify-between rounded-lg border border-border bg-muted px-4 py-3">
                      <div>
                        <div className="text-sm font-medium">{s.device}</div>
                        <div className="text-xs text-muted-foreground mt-0.5">{s.ip} · {s.loc} · {s.time}</div>
                      </div>
                      {!s.time.includes("Current") && (
                        <button className="inline-flex min-h-6 items-center px-2 py-1 text-xs text-destructive hover:underline">Revoke</button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {active === "integrations" && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold border-b border-border pb-3">Integrations</h2>
              {/* DEMO_CONTENT
                  Real-vendor names below previously named Slack / PagerDuty /
                  Jira / Splunk / Okta / AWS Security Hub / AWS GuardDuty as
                  if integration was a SHIPPED CAPABILITY. On a TEMPLATE this
                  is direct trademark misuse + Lanham Act §43(a) false-
                  affiliation when developers ship unedited. Replace each entry
                  with the integrations YOU genuinely offer; never set
                  `connected: true` for a vendor you do not have working
                  connectivity to. */}
              {[
                { name: "Chat & Alerting",      desc: "Route alerts to your team chat channels",         connected: false },
                { name: "Incident Management",  desc: "Sync incidents with your on-call platform",       connected: false },
                { name: "Issue Tracker",        desc: "Open tickets from alerts automatically",          connected: false },
                { name: "SIEM & Log Platform",  desc: "Forward enriched events to your log store",       connected: false },
                { name: "Identity Provider",    desc: "SSO and user provisioning via SAML / SCIM",       connected: false },
                { name: "Cloud Security Feed",  desc: "Ingest findings from your cloud posture tools",   connected: false },
              ].map((integration) => (
                <div key={integration.name} className="flex items-center justify-between rounded-xl border border-border bg-muted px-5 py-4">
                  <div>
                    <div className="text-sm font-semibold">{integration.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{integration.desc}</div>
                  </div>
                  <button className={`rounded-lg px-4 py-1.5 text-xs font-medium transition-colors ${
                    integration.connected
                      ? "border border-safe/20 bg-safe/10 text-safe hover:bg-safe/15"
                      : "border border-border hover:bg-muted/50"
                  }`}>
                    {integration.connected ? "Connected" : "Connect"}
                  </button>
                </div>
              ))}
            </div>
          )}

          {active === "danger" && (
            <div className="space-y-4">
              <h2 className="text-base font-semibold text-critical border-b border-critical/20 pb-3">Danger Zone</h2>
              {[
                { action: "Suspend Account",      desc: "Temporarily disable login. All data is preserved." },
                { action: "Export All Data",       desc: "Download all your security events, alerts, and reports." },
                { action: "Transfer Ownership",    desc: "Transfer your Super Admin role to another member." },
                { action: "Delete Organisation",   desc: "Permanently delete your org and all data. This cannot be undone." },
              ].map((item) => (
                <div key={item.action} className="flex items-center justify-between rounded-xl border border-critical/20 bg-critical/5 px-5 py-4">
                  <div>
                    <div className="text-sm font-semibold text-foreground">{item.action}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{item.desc}</div>
                  </div>
                  <button className="rounded-lg border border-critical/30 bg-critical/10 px-4 py-1.5 text-xs font-medium text-critical hover:bg-critical/20 transition-colors">
                    {item.action.split(" ")[0]}
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}


