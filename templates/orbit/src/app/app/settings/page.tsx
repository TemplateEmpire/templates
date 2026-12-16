import type { Metadata } from "next";
import { Github, Slack, Palette, GitBranch } from "lucide-react";
import { AppShell } from "@/components/layout/app-shell";
import { WorkspaceSettingsForm } from "@/components/app/workspace-settings-form";

export const metadata: Metadata = {
  title: "Settings | Orbit",
  description: "Manage your workspace settings, integrations, and notifications.",
};

const SETTINGS_NAV = [
  { label: "Workspace", active: true },
  { label: "Members" },
  { label: "Integrations" },
  { label: "Notifications" },
  { label: "API" },
];

const INTEGRATIONS_LIST = [
  { name: "GitHub", description: "Sync branches, PRs, and commits with issues.", icon: Github, connected: true },
  { name: "Slack", description: "Post notifications and create issues from messages.", icon: Slack, connected: true },
  { name: "Design Files", description: "Embed design files directly on issues.", icon: Palette, connected: false },
  { name: "Jira", description: "One-click migration from existing projects.", icon: GitBranch, connected: false },
];

const NOTIFICATIONS = [
  { label: "Issues assigned to me", defaultOn: true },
  { label: "Comments on my issues", defaultOn: true },
  { label: "Sprint start / end", defaultOn: true },
  { label: "Pull request status changes", defaultOn: false },
  { label: "Daily digest email", defaultOn: false },
];

export default function SettingsPage() {
  return (
    <AppShell>
      <div className="p-5 md:p-7 max-w-[1000px] mx-auto">
        <h1 className="text-lg font-bold text-[var(--text-primary)] mb-6">Settings</h1>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {/* Left nav */}
          <nav className="flex flex-row md:flex-col gap-1">
            {SETTINGS_NAV.map((item) => (
              <button
                key={item.label}
                className={`w-full text-left rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  item.active
                    ? "bg-[var(--brand-accent-subtle)] text-[var(--brand-accent-text)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          {/* Content */}
          <div className="md:col-span-3 flex flex-col gap-5">
            {/* Workspace */}
            <section className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Workspace</h2>
              <WorkspaceSettingsForm />
            </section>

            {/* Notifications */}
            <section className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Notifications</h2>
              <ul className="space-y-3">
                {NOTIFICATIONS.map((n) => (
                  <li key={n.label} className="flex items-center justify-between">
                    <span className="text-xs text-[var(--text-secondary)]">{n.label}</span>
                    <div className="relative">
                      <input
                        type="checkbox"
                        defaultChecked={n.defaultOn}
                        className="sr-only peer"
                        id={`notif-${n.label}`}
                        aria-label={n.label}
                      />
                      <label
                        htmlFor={`notif-${n.label}`}
                        aria-label={n.label}
                        className="relative flex h-5 w-9 cursor-pointer items-center rounded-full bg-[var(--bg-overlay)] peer-checked:bg-[var(--brand-accent-solid)] transition-colors after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-4"
                      />
                    </div>
                  </li>
                ))}
              </ul>
            </section>

            {/* Integrations */}
            <section className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5">
              <h2 className="text-sm font-semibold text-[var(--text-primary)] mb-4">Integrations</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {INTEGRATIONS_LIST.map(({ name, description, icon: Icon, connected }) => (
                  <div
                    key={name}
                    className="flex items-start gap-3 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] p-3.5"
                  >
                    <div className="h-8 w-8 rounded-lg bg-[var(--bg-overlay)] flex items-center justify-center shrink-0">
                      <Icon size={16} className="text-[var(--text-secondary)]" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-semibold text-[var(--text-primary)] mb-0.5">{name}</p>
                      <p className="text-[10px] text-[var(--text-tertiary)] leading-relaxed">{description}</p>
                    </div>
                    <button
                      className={`shrink-0 rounded-md px-2.5 py-1 text-[10px] font-semibold transition-colors ${
                        connected
                          ? "bg-[var(--brand-teal)]/15 text-[var(--brand-teal)] hover:bg-[var(--brand-teal)]/25"
                          : "bg-[var(--bg-overlay)] text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
                      }`}
                    >
                      {connected ? "Connected" : "Connect"}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* Danger zone */}
            <section className="rounded-xl border border-severity-error/30 bg-severity-error/5 p-5">
              <h2 className="text-sm font-semibold text-severity-error mb-3">Danger zone</h2>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-medium text-[var(--text-secondary)]">Delete workspace</p>
                  <p className="text-[11px] text-[var(--text-tertiary)]">
                    Permanently delete this workspace and all its data.
                  </p>
                </div>
                <button className="rounded-lg border border-severity-error/40 px-3 py-1.5 text-xs font-medium text-severity-error hover:bg-severity-error/10 transition-colors">
                  Delete workspace
                </button>
              </div>
            </section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
