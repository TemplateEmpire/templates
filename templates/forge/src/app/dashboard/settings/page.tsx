"use client";

import { useEffect, useState } from "react";
import { User, Bell, Shield, Palette, AlertTriangle } from "lucide-react";
import { MotionDiv } from "@/lib/motion";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";

/* DEMO_CONTENT */

function FieldRow({ label, value, type = "text" }: Readonly<{ label: string; value: string; type?: string }>) {
  const id = `field-${label.toLowerCase().replace(/\s+/g, "-")}`;
  return (
    <div className="flex flex-col gap-1.5 sm:grid sm:grid-cols-[140px_1fr] sm:items-center sm:gap-4">
      <label htmlFor={id} className="text-sm text-[var(--text-secondary)]">
        {label}
      </label>
      <input
        id={id}
        type={type}
        defaultValue={value}
        className="w-full rounded-md border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-[var(--brand-accent)] focus:outline-none focus:ring-1 focus:ring-[var(--brand-accent)]"
      />
    </div>
  );
}

function ToggleRow({
  label,
  description,
  defaultChecked = false,
}: Readonly<{ label: string; description: string; defaultChecked?: boolean }>) {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="flex items-start justify-between gap-8 py-3 border-b border-[var(--border-primary)] last:border-0">
      <div>
        <p className="text-sm text-[var(--text-primary)]">{label}</p>
        <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => setChecked((c) => !c)}
        className="relative mt-0.5 flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
      >
        <span
          aria-hidden="true"
          className={`relative inline-flex h-6 w-11 items-center rounded-full border border-[var(--border-primary)] transition-colors ${
            checked ? "bg-[var(--brand-accent)]" : "bg-[var(--bg-elevated)]"
          }`}
        >
          <span
            className={`pointer-events-none absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-[var(--bg-deep)] shadow transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`}
          />
        </span>
      </button>
    </div>
  );
}

const SECTIONS = [
  { id: "profile", label: "Profile", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "security", label: "Security", icon: Shield },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "danger", label: "Danger Zone", icon: AlertTriangle },
] as const;

type SectionId = (typeof SECTIONS)[number]["id"];
type DangerTarget = "project" | "account";

const SECTION_IDS = SECTIONS.map((s) => s.id) as readonly SectionId[];

function isSectionId(v: string): v is SectionId {
  return (SECTION_IDS as readonly string[]).includes(v);
}

export default function SettingsPage() {
  const [active, setActive] = useState<SectionId>("profile");
  const [statusMessage, setStatusMessage] = useState("");
  const [pendingDanger, setPendingDanger] = useState<DangerTarget | null>(null);

  /* Sync active section with URL hash so sections are deep-linkable,
     shareable, and work with browser back/forward navigation. */
  useEffect(() => {
    const readHash = () => {
      const id = window.location.hash.slice(1);
      if (id && isSectionId(id)) setActive(id);
    };
    readHash();
    window.addEventListener("hashchange", readHash);
    return () => window.removeEventListener("hashchange", readHash);
  }, []);

  function selectSection(id: SectionId) {
    setActive(id);
    setPendingDanger(null);
    if (typeof window !== "undefined") {
      /* `replaceState` rather than hash assign avoids scroll-to-anchor jump
         and still updates URL for sharing. */
      window.history.replaceState(null, "", `#${id}`);
    }
  }

  function saveProfile(): void {
    setStatusMessage("Profile changes saved.");
  }

  function revokeSessions(): void {
    setStatusMessage("All active sessions were revoked.");
  }

  function handleDangerAction(target: DangerTarget): void {
    if (pendingDanger === target) {
      setStatusMessage(target === "project" ? "Project deletion queued." : "Account deletion request queued.");
      setPendingDanger(null);
      return;
    }
    setPendingDanger(target);
    setStatusMessage(`Click confirm to ${target === "project" ? "delete this project" : "delete the account"}.`);
  }

  return (
    <MotionDiv variants={smoothStagger} initial="hidden" animate="visible" className="space-y-4">
      <MotionDiv variants={smoothFadeUp}>
        <h1 className="text-xl font-semibold text-[var(--text-primary)]">Settings</h1>
        <p className="mt-1 text-sm text-[var(--text-tertiary)]">Manage your account and platform preferences.</p>
      </MotionDiv>

      {statusMessage && (
        <MotionDiv
          variants={smoothFadeUp}
          role="status"
          aria-live="polite"
          className="rounded-md border border-[var(--border-primary)] bg-[var(--bg-surface)] px-4 py-2 text-sm text-[var(--text-secondary)]"
        >
          {statusMessage}
        </MotionDiv>
      )}

      <MotionDiv variants={smoothFadeUp} className="grid gap-6 lg:grid-cols-[200px_1fr]">
        {/* Left nav */}
        <nav className="flex flex-row gap-1 lg:flex-col">
          {SECTIONS.map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => selectSection(id)}
              aria-label={label}
              aria-current={active === id ? "page" : undefined}
              className={`flex min-h-11 min-w-11 items-center justify-center gap-2.5 rounded-md px-3 py-2 text-left text-sm transition-colors lg:justify-start ${
                active === id
                  ? id === "danger"
                    ? "bg-[var(--accent-red-muted)] text-[var(--accent-red)]"
                    : "bg-[var(--hover-bg-strong)] text-[var(--text-primary)] font-medium"
                  : id === "danger"
                    ? "text-[var(--accent-red)] hover:bg-[var(--accent-red-muted)]"
                    : "text-[var(--text-secondary)] hover:bg-[var(--hover-bg)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span className="hidden lg:inline">{label}</span>
            </button>
          ))}
        </nav>

        {/* Right content */}
        <div className="min-w-0 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-surface)] p-4 sm:p-6">
          {active === "profile" && (
            <div className="space-y-5">
              <div>
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Profile</h2>
                <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">Your personal account information.</p>
              </div>
              <div className="space-y-4">
                <FieldRow label="Name" value="Sarah Whitmore" />
                <FieldRow label="Email" value="sarah.whitmore@example.com" type="email" />
                <FieldRow label="Username" value="sarahwhitmore" />
              </div>
              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={saveProfile}
                  className="min-h-11 rounded-md bg-[var(--brand-accent)] px-4 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-[var(--brand-accent-hover)]"
                >
                  Save changes
                </button>
              </div>
            </div>
          )}

          {active === "notifications" && (
            <div className="space-y-1">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Notifications</h2>
                <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">Configure when and how you get notified.</p>
              </div>
              <ToggleRow label="Email alerts" description="Get email for failed deployments and incidents." defaultChecked />
              <ToggleRow label="Webhook failures" description="Notify when webhook delivery fails 3+ times." defaultChecked />
              <ToggleRow label="Usage warnings" description="Alert when approaching plan limits." />
              <ToggleRow label="Changelog updates" description="Weekly digest of new platform features." />
            </div>
          )}

          {active === "security" && (
            <div className="space-y-1">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Security</h2>
                <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">Two-factor authentication and session management.</p>
              </div>
              <ToggleRow label="Two-factor authentication" description="Require 2FA for all sign-ins." defaultChecked />
              <ToggleRow label="Session timeout" description="Auto-logout after 30 minutes of inactivity." />
              <div className="pt-4 mt-2">
                <button
                  type="button"
                  onClick={revokeSessions}
                  className="min-h-11 rounded px-2 text-sm text-[var(--status-error)] transition-colors hover:text-[var(--status-error)]/80"
                >
                  Revoke all active sessions
                </button>
              </div>
            </div>
          )}

          {active === "appearance" && (
            <div className="space-y-1">
              <div className="mb-4">
                <h2 className="text-sm font-semibold text-[var(--text-primary)]">Appearance</h2>
                <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">Customize the look and feel of your dashboard.</p>
              </div>
              <ToggleRow label="Reduced motion" description="Disable animations throughout the dashboard." />
              <ToggleRow label="Compact mode" description="Reduce spacing and padding for dense layouts." />
            </div>
          )}

          {active === "danger" && (
            <div>
              <h2 className="text-sm font-semibold text-[var(--status-error)]">Danger Zone</h2>
              <p className="mt-1 text-xs text-[var(--text-tertiary)]">
                Permanently delete your account and all associated data. This action cannot be undone.
              </p>
              <div className="mt-6 space-y-3">
                <div className="flex flex-col gap-3 rounded-md border border-[var(--border-primary)] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-[var(--text-primary)]">Delete this project</p>
                    <p className="text-xs text-[var(--text-tertiary)]">Removes all keys, webhooks, and event data.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDangerAction("project")}
                    className="rounded-md border border-[var(--status-error)]/40 px-3 py-2.5 text-xs font-medium text-[var(--status-error)] min-h-[44px] transition-colors hover:bg-[var(--status-error)]/10"
                  >
                    {pendingDanger === "project" ? "Confirm delete project" : "Delete project"}
                  </button>
                </div>
                <div className="flex flex-col gap-3 rounded-md border border-[var(--status-error)]/30 bg-[var(--status-error)]/5 p-4 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-medium text-[var(--status-error)]">Delete account</p>
                    <p className="text-xs text-[var(--text-tertiary)]">Permanently deletes your account and all projects.</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDangerAction("account")}
                    className="rounded-md border border-[var(--status-error)]/40 px-3 py-2.5 text-xs font-medium text-[var(--status-error)] min-h-[44px] transition-colors hover:bg-[var(--status-error)]/10"
                  >
                    {pendingDanger === "account" ? "Confirm delete account" : "Delete account"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </MotionDiv>
    </MotionDiv>
  );
}
