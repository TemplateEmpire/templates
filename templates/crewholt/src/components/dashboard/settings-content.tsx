/* DEMO_CONTENT
 * Interactive settings demo. Developer wires the form fields to their own
 * persistence (server actions, API routes, or a state store) before
 * publishing.
 */
"use client";

import { useState } from "react";
import { Pencil, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface SectionMeta {
  id: string;
  title: string;
}

const SECTIONS: readonly SectionMeta[] = [
  { id: "org", title: "Organisation" },
  { id: "notifications", title: "Notifications" },
  { id: "integrations", title: "Integrations" },
] as const;

type DigestCadence = "daily" | "weekly" | "off";
const DIGEST_OPTIONS: ReadonlyArray<{ value: DigestCadence; label: string }> = [
  { value: "daily", label: "Daily" },
  { value: "weekly", label: "Weekly" },
  { value: "off", label: "Off" },
];

/* ---------- inline primitives -------------------------------------------- */

function Segmented<T extends string>({
  value,
  onChange,
  options,
  ariaLabel,
}: {
  value: T;
  onChange: (v: T) => void;
  options: ReadonlyArray<{ value: T; label: string }>;
  ariaLabel: string;
}) {
  // Implemented as a group of `aria-pressed` toggle buttons rather than
  // ARIA's radiogroup pattern: the WAI-ARIA radio contract requires roving
  // tabindex + arrow-key navigation, which is heavier than this control
  // earns. The toggle-button pattern keeps each option natively tabbable,
  // matches semantics, and is what shadcn/Radix `<ToggleGroup>` does.
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className="inline-flex rounded-lg border border-(--border-default) bg-(--bg-elevated) p-0.5"
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <button
            key={opt.value}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(opt.value)}
            className={cn(
              "min-h-[36px] rounded-md px-3 text-xs font-medium transition-colors",
              active
                ? "bg-(--brand-rose) text-(--bg-deep) shadow-sm"
                : "text-(--text-secondary) hover:text-(--text-primary)"
            )}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
  );
}

function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 py-3 text-left first:pt-0 last:pb-0"
    >
      <span className="flex flex-col gap-0.5">
        <span className="text-sm text-(--text-primary)">{label}</span>
        {description ? (
          <span className="text-xs text-(--text-tertiary)">{description}</span>
        ) : null}
      </span>
      <span
        className={cn(
          "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
          checked ? "bg-(--brand-rose)" : "bg-(--border-strong)"
        )}
      >
        <span
          className={cn(
            "inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform",
            checked ? "translate-x-5" : "translate-x-0.5"
          )}
        />
      </span>
    </button>
  );
}

function EditableRow({
  label,
  value,
  onChange,
  id,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  id: string;
}) {
  const [editing, setEditing] = useState(false);
  const labelId = `${id}-label`;
  return (
    <div className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0">
      {/* In display mode the row has no input, so we render a plain span
          with an `id` instead of a <label htmlFor>. When the row flips to
          editing mode the <Input> picks the same id up via `aria-labelledby`
          so the label/control association is correct in both states. */}
      {editing ? (
        <Label htmlFor={id} id={labelId} className="mb-0 text-sm text-(--text-secondary)">
          {label}
        </Label>
      ) : (
        <span id={labelId} className="text-sm text-(--text-secondary)">
          {label}
        </span>
      )}
      <div className="flex min-w-0 items-center gap-2">
        {editing ? (
          <>
            <Input
              id={id}
              aria-labelledby={labelId}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              className="w-56"
              wrap={false}
            />
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Confirm ${label}`}
              onClick={() => setEditing(false)}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
            </Button>
          </>
        ) : (
          <>
            <span className="truncate text-sm font-medium text-(--text-primary)">
              {value}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Edit ${label}`}
              onClick={() => setEditing(true)}
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------- page --------------------------------------------------------- */

export function SettingsContent() {
  const [companyName, setCompanyName] = useState("Acme Corp");
  const [companySize, setCompanySize] = useState("201–500");
  const [timezone, setTimezone] = useState("Europe/London");
  const [digest, setDigest] = useState<DigestCadence>("daily");
  const [leaveAlerts, setLeaveAlerts] = useState(true);
  const [reviewReminderDays, setReviewReminderDays] = useState("7 days before deadline");
  const [slackWorkspace, setSlackWorkspace] = useState("Acme team chat");
  const [googleWorkspace, setGoogleWorkspace] = useState("Connected");
  const [calendarSync, setCalendarSync] = useState(true);

  return (
    <div className="p-6">
      {/* Header */}
      <div className="mb-8 max-w-2xl">
        <h1
          className="font-bold text-(--text-primary)"
          style={{ fontSize: "var(--step-3)" }}
        >
          Settings
        </h1>
        <p className="mt-1 text-sm text-(--text-secondary)">
          Manage your workspace configuration and preferences.
        </p>
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:gap-10">
        {/* Left-rail anchors */}
        <nav
          aria-label="Settings sections"
          className="lg:sticky lg:top-20 lg:w-48 lg:shrink-0"
        >
          <ul className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
            {SECTIONS.map((s) => (
              <li key={s.id}>
                <a
                  href={`#${s.id}`}
                  className="inline-flex w-full items-center rounded-lg px-3 py-2 text-sm font-medium text-(--text-secondary) hover:bg-(--bg-elevated) hover:text-(--text-primary) transition-colors"
                >
                  {s.title}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sections */}
        <div className="flex max-w-2xl flex-1 flex-col gap-6">
          {/* Organisation */}
          <section id="org" className="panel overflow-hidden" aria-labelledby="org-heading">
            <div className="border-b border-(--border-default) bg-(--bg-elevated) px-5 py-4">
              <h2 id="org-heading" className="text-sm font-semibold text-(--text-primary)">
                Organisation
              </h2>
            </div>
            <div className="divide-y divide-(--border-default) px-5 py-4">
              <EditableRow id="org-name" label="Company name" value={companyName} onChange={setCompanyName} />
              <EditableRow id="org-size" label="Company size" value={companySize} onChange={setCompanySize} />
              <EditableRow id="org-tz" label="Primary timezone" value={timezone} onChange={setTimezone} />
            </div>
          </section>

          {/* Notifications */}
          <section
            id="notifications"
            className="panel overflow-hidden"
            aria-labelledby="notifications-heading"
          >
            <div className="border-b border-(--border-default) bg-(--bg-elevated) px-5 py-4">
              <h2 id="notifications-heading" className="text-sm font-semibold text-(--text-primary)">
                Notifications
              </h2>
            </div>
            <div className="divide-y divide-(--border-default) px-5 py-4">
              <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
                <div className="flex flex-col gap-0.5">
                  <span className="text-sm text-(--text-primary)">Email digest frequency</span>
                  <span className="text-xs text-(--text-tertiary)">
                    How often you receive the team activity roll-up.
                  </span>
                </div>
                <Segmented
                  value={digest}
                  onChange={setDigest}
                  options={DIGEST_OPTIONS}
                  ariaLabel="Email digest frequency"
                />
              </div>
              <Toggle
                checked={leaveAlerts}
                onChange={setLeaveAlerts}
                label="Leave request alerts"
                description="Notify approvers within 1 minute of submission."
              />
              <EditableRow
                id="review-reminder"
                label="Review cycle reminders"
                value={reviewReminderDays}
                onChange={setReviewReminderDays}
              />
            </div>
          </section>

          {/* Integrations */}
          <section
            id="integrations"
            className="panel overflow-hidden"
            aria-labelledby="integrations-heading"
          >
            <div className="border-b border-(--border-default) bg-(--bg-elevated) px-5 py-4">
              <h2 id="integrations-heading" className="text-sm font-semibold text-(--text-primary)">
                Integrations
              </h2>
            </div>
            <div className="divide-y divide-(--border-default) px-5 py-4">
              <EditableRow
                id="slack-workspace"
                label="Team chat workspace"
                value={slackWorkspace}
                onChange={setSlackWorkspace}
              />
              <EditableRow
                id="google-workspace"
                label="Calendar & identity"
                value={googleWorkspace}
                onChange={setGoogleWorkspace}
              />
              <Toggle
                checked={calendarSync}
                onChange={setCalendarSync}
                label="Calendar sync"
                description="Push approved PTO to team calendars in real-time."
              />
            </div>
          </section>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary">Cancel</Button>
            <Button variant="default">Save changes</Button>
          </div>
        </div>
      </div>
    </div>
  );
}
