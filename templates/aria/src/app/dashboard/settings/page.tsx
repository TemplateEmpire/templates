/* DEMO_CONTENT */
/*
 * Dashboard surface: renders demo seed data imported from a sibling
 * `*-data.ts` file (look for the import at the top of the source).
 * The data file carries the canonical replacement checklist; this page is
 * presentation only. Developers must replace seed data, plan limits, demo
 * counts, fake usernames, fake emails, and any plausible-looking metrics
 * before publishing. See DEMO_CONTENT.md for the full list.
 */

"use client";

import { useState, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { TABS, NOTIFICATION_PREFS } from "@/components/dashboard/settings-data";
import type { TabId } from "@/components/dashboard/settings-data";
import { SettingsProfile } from "@/components/dashboard/SettingsProfile";
import { SettingsBilling } from "@/components/dashboard/SettingsBilling";
import { SettingsNotifications } from "@/components/dashboard/SettingsNotifications";
import { SettingsIntegrations } from "@/components/dashboard/SettingsIntegrations";
import { SettingsSecurity } from "@/components/dashboard/SettingsSecurity";
import { useManagedTimeout } from "@/hooks";

type SettingsTabPrefix = "settings-desktop" | "settings-mobile";

export default function SettingsPage() {
  const [tab, setTab] = useState<TabId>("profile");
  const [notifications, setNotifications] = useState(() =>
    Object.fromEntries(NOTIFICATION_PREFS.map((n) => [n.id, n.enabled]))
  );
  const [saved, setSaved] = useState(false);
  const scheduleSavedReset = useManagedTimeout();

  const handleSave = () => {
    setSaved(true);
    scheduleSavedReset(() => setSaved(false), 2000);
  };

  const getPanelLabelIds = (id: TabId) => `settings-desktop-tab-${id} settings-mobile-tab-${id}`;

  const toggleNotification = (id: string) => {
    setNotifications((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const focusSettingsTab = (prefix: SettingsTabPrefix, nextTab: TabId) => {
    setTab(nextTab);
    window.requestAnimationFrame(() => {
      document.getElementById(`${prefix}-tab-${nextTab}`)?.focus();
    });
  };

  const handleSettingsTabKeyDown = (
    prefix: SettingsTabPrefix,
    event: KeyboardEvent<HTMLButtonElement>,
    index: number,
  ) => {
    if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    const lastIndex = TABS.length - 1;
    const nextIndex = event.key === "Home"
      ? 0
      : event.key === "End"
        ? lastIndex
        : event.key === "ArrowRight" || event.key === "ArrowDown"
          ? (index + 1) % TABS.length
          : (index - 1 + TABS.length) % TABS.length;
    const nextTab = TABS[nextIndex]?.id;
    if (nextTab) focusSettingsTab(prefix, nextTab);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-(--text-primary)">Settings</h1>
          <p className="text-sm text-(--text-tertiary)">Manage your account, team, and integrations.</p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="flex items-center gap-1.5 rounded-xl bg-(--brand-accent) px-4 py-2 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)"
        >
          {saved ? <Check className="h-3.5 w-3.5" /> : null}
          {saved ? "Saved!" : "Save Changes"}
        </button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Tabs */}
        <div className="hidden w-48 shrink-0 space-y-1 md:block" role="tablist" aria-label="Settings sections">
          {TABS.map((t, index) => (
            <button
              key={t.id}
              id={`settings-desktop-tab-${t.id}`}
              type="button"
              role="tab"
              tabIndex={tab === t.id ? 0 : -1}
              aria-selected={tab === t.id}
              aria-controls={`settings-panel-${t.id}`}
              onClick={() => setTab(t.id)}
              onKeyDown={(event) => handleSettingsTabKeyDown("settings-desktop", event, index)}
              className={`relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                tab === t.id
                  ? "text-(--brand-accent-text)"
                  : "text-(--text-secondary) hover:bg-(--glass-5) hover:text-(--text-primary)"
              }`}
            >
              {tab === t.id && (
                <motion.span
                  layoutId="settings-tab-active"
                  className="absolute inset-0 rounded-xl bg-(--brand-accent)/10"
                  transition={{ type: "spring", stiffness: 350, damping: 30 }}
                />
              )}
              <t.icon className="relative z-10 h-4 w-4" aria-hidden="true" />
              <span className="relative z-10">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="min-w-0 flex-1 space-y-6">
          {/* Mobile Tab Bar */}
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-1 md:hidden" role="tablist" aria-label="Settings sections">
            {TABS.map((t, index) => (
              <button
                key={t.id}
                id={`settings-mobile-tab-${t.id}`}
                type="button"
                role="tab"
                tabIndex={tab === t.id ? 0 : -1}
                aria-selected={tab === t.id}
                aria-controls={`settings-panel-${t.id}`}
                onClick={() => setTab(t.id)}
                onKeyDown={(event) => handleSettingsTabKeyDown("settings-mobile", event, index)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors ${
                  tab === t.id ? "bg-(--brand-accent)/10 text-(--brand-accent-text)" : "text-(--text-tertiary)"
                }`}
              >
                <t.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.label}
              </button>
            ))}
          </div>

          {tab === "profile" && (
            <div id="settings-panel-profile" role="tabpanel" aria-labelledby={getPanelLabelIds("profile")}>
              <SettingsProfile />
            </div>
          )}
          {tab === "billing" && (
            <div id="settings-panel-billing" role="tabpanel" aria-labelledby={getPanelLabelIds("billing")}>
              <SettingsBilling />
            </div>
          )}
          {tab === "notifications" && (
            <div id="settings-panel-notifications" role="tabpanel" aria-labelledby={getPanelLabelIds("notifications")}>
              <SettingsNotifications notifications={notifications} onToggle={toggleNotification} />
            </div>
          )}
          {tab === "integrations" && (
            <div id="settings-panel-integrations" role="tabpanel" aria-labelledby={getPanelLabelIds("integrations")}>
              <SettingsIntegrations />
            </div>
          )}
          {tab === "security" && (
            <div id="settings-panel-security" role="tabpanel" aria-labelledby={getPanelLabelIds("security")}>
              <SettingsSecurity />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
