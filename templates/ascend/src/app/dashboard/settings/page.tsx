import type { Metadata } from "next";
import {
  Building2,
  Bell,
  Link2,
  Shield,
  Moon,
  Globe,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export const metadata: Metadata = { title: "Settings" };

interface SettingRowProps {
  label: string;
  description: string;
  children: React.ReactNode;
}

function SettingRow({ label, description, children }: SettingRowProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4 py-4 border-b border-(--border-default) last:border-b-0">
      <div>
        <p className="text-sm font-medium text-(--text-primary)">{label}</p>
        <p className="text-xs text-(--text-tertiary) mt-0.5 max-w-xs">{description}</p>
      </div>
      <div className="shrink-0">{children}</div>
    </div>
  );
}

function ToggleSwitch({ defaultChecked = false, label }: { defaultChecked?: boolean; label: string }) {
  return (
    <label className="relative inline-flex cursor-pointer items-center gap-2" aria-label={label}>
      <span className="sr-only">{label}</span>
      <div
        className={`relative h-5 w-9 rounded-full transition-colors ${defaultChecked ? "bg-(--brand-indigo)" : "bg-(--border-default)"}`}
      >
        <span
          className={`absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${defaultChecked ? "translate-x-4" : "translate-x-0"}`}
        />
      </div>
    </label>
  );
}

export default function SettingsPage() {
  return (
    <div className="p-6 lg:p-8 max-w-[800px]">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-(--text-primary)">Settings</h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Manage your organisation profile, integrations, and preferences.
        </p>
      </div>

      {/* Organisation */}
      <section className="panel p-5 mb-6" aria-labelledby="org-settings-title">
        <div className="flex items-center gap-2 mb-4">
          <Building2 className="h-4 w-4 text-(--brand-accent-text)" aria-hidden />
          <h2 id="org-settings-title" className="text-sm font-semibold text-(--text-primary)">
            Organisation
          </h2>
        </div>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-(--text-primary) mb-1.5" htmlFor="org-name">
              Organisation name
            </label>
            <input
              id="org-name"
              type="text"
              defaultValue="Acme Corporation"
              className="w-full rounded-lg border border-(--border-default) bg-(--bg-surface) px-3.5 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-indigo) focus:outline-none focus:ring-2 focus:ring-(--brand-indigo-muted) transition-colors"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-(--text-primary) mb-1.5" htmlFor="org-domain">
              Primary domain
            </label>
            <input
              id="org-domain"
              type="text"
              defaultValue="acme.com"
              className="w-full rounded-lg border border-(--border-default) bg-(--bg-surface) px-3.5 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-indigo) focus:outline-none focus:ring-2 focus:ring-(--brand-indigo-muted) transition-colors"
            />
          </div>
          <Button size="sm">Save changes</Button>
        </div>
      </section>

      {/* Notifications */}
      <section className="panel p-5 mb-6" aria-labelledby="notif-settings-title">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="h-4 w-4 text-(--brand-accent-text)" aria-hidden />
          <h2 id="notif-settings-title" className="text-sm font-semibold text-(--text-primary)">
            Notifications
          </h2>
        </div>
        <SettingRow label="Weekly digest" description="Receive a summary of team learning activity every Monday.">
          <ToggleSwitch defaultChecked label="Weekly digest" />
        </SettingRow>
        <SettingRow label="Streak reminders" description="Email reminder when a learner's streak is at risk.">
          <ToggleSwitch defaultChecked label="Streak reminders" />
        </SettingRow>
        <SettingRow label="New credential issued" description="Notify admins when a credential is earned.">
          <ToggleSwitch label="New credential issued" />
        </SettingRow>
      </section>

      {/* Integrations */}
      <section className="panel p-5 mb-6" aria-labelledby="int-settings-title">
        <div className="flex items-center gap-2 mb-4">
          <Link2 className="h-4 w-4 text-(--brand-accent-text)" aria-hidden />
          <h2 id="int-settings-title" className="text-sm font-semibold text-(--text-primary)">
            Integrations
          </h2>
        </div>
        {[
          { name: "Slack", status: "connected" as const },
          { name: "SCORM / xAPI", status: "available" as const },
          { name: "HRIS (Workday)", status: "available" as const },
          { name: "SSO (SAML 2.0)", status: "enterprise" as const },
        ].map(({ name, status }) => (
          <SettingRow key={name} label={name} description={status === "connected" ? "Active" : status === "enterprise" ? "Available on Enterprise plan" : "Connect to sync data"}>
            {status === "connected" ? (
              <Badge variant="active" className="text-xs">Connected</Badge>
            ) : status === "enterprise" ? (
              <Badge variant="pending" className="text-xs">Enterprise</Badge>
            ) : (
              <Button variant="outline" size="sm">Connect</Button>
            )}
          </SettingRow>
        ))}
      </section>

      {/* Appearance */}
      <section className="panel p-5 mb-6" aria-labelledby="appear-settings-title">
        <div className="flex items-center gap-2 mb-4">
          <Moon className="h-4 w-4 text-(--brand-accent-text)" aria-hidden />
          <h2 id="appear-settings-title" className="text-sm font-semibold text-(--text-primary)">
            Appearance
          </h2>
        </div>
        <SettingRow label="Dark mode" description="Switch the dashboard to a dark colour scheme.">
          <ToggleSwitch label="Dark mode" />
        </SettingRow>
      </section>

      {/* Security & Privacy */}
      <section className="panel p-5" aria-labelledby="sec-settings-title">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="h-4 w-4 text-(--brand-accent-text)" aria-hidden />
          <h2 id="sec-settings-title" className="text-sm font-semibold text-(--text-primary)">
            Security & Privacy
          </h2>
        </div>
        <SettingRow label="Two-factor authentication" description="Require 2FA for all admin accounts.">
          <ToggleSwitch defaultChecked label="Two-factor authentication" />
        </SettingRow>
        <SettingRow label="Data residency" description="Where your data is stored.">
          <div className="flex items-center gap-2">
            <Globe className="h-4 w-4 text-(--text-tertiary)" aria-hidden />
            <span className="text-sm text-(--text-secondary)">EU (Frankfurt)</span>
          </div>
        </SettingRow>
      </section>
    </div>
  );
}
