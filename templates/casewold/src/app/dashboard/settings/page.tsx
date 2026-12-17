/* DEMO_CONTENT
 * This settings page contains sample UI for demonstration purposes.
 * Wire up to your real settings/account management before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState, useRef, useEffect } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { TABS, NOTIFICATION_PREFS } from "@/components/dashboard/settings-data";
import type { TabId } from "@/components/dashboard/settings-data";
import { SettingsProfile } from "@/components/dashboard/SettingsProfile";
import { SettingsBilling } from "@/components/dashboard/SettingsBilling";
import { SettingsNotifications } from "@/components/dashboard/SettingsNotifications";
import { SettingsIntegrations } from "@/components/dashboard/SettingsIntegrations";
import { SettingsSecurity } from "@/components/dashboard/SettingsSecurity";

export default function SettingsPage() {
  const [tab, setTab] = useState<TabId>("profile");
  const [notifications, setNotifications] = useState(() =>
    Object.fromEntries(NOTIFICATION_PREFS.map((n) => [n.id, n.enabled]))
  );
  const [saved, setSaved] = useState(false);
  const savedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (savedTimerRef.current !== null) clearTimeout(savedTimerRef.current);
    };
  }, []);

  const handleSave = () => {
    setSaved(true);
    savedTimerRef.current = setTimeout(() => setSaved(false), 2000);
  };

  const toggleNotification = (id: string) => {
    setNotifications((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  /* Arrow keys, Home and End move between tabs and take focus with them. */
  function onTabKeyDown(e: React.KeyboardEvent<HTMLButtonElement>) {
    const moves: Record<string, number> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    const buttons = Array.from(
      e.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]') ?? [],
    );
    const step = moves[e.key];
    let next = buttons.indexOf(e.currentTarget);
    if (step !== undefined) next = (next + step + buttons.length) % buttons.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = buttons.length - 1;
    else return;
    e.preventDefault();
    const target = TABS[next];
    if (target) setTab(target.id as TabId);
    buttons[next]?.focus();
  }

  return (
    <div className="space-y-6">
      <div className="animate-enter flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-(--text-primary)">Settings</h1>
          <p className="text-sm text-(--text-tertiary)">Manage your account, team, and integrations.</p>
        </div>
        <button
          type="button"
          onClick={handleSave}
          className="flex items-center gap-1.5 rounded-xl bg-(--brand-accent) px-4 py-2 text-sm font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover)"
        >
          {saved ? <Check className="h-3.5 w-3.5" /> : null}
          {saved ? "Saved!" : "Save Changes"}
        </button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Tabs */}
        <div
          className="animate-enter hidden w-48 shrink-0 space-y-1 md:block"
          role="tablist"
          aria-label="Settings sections"
          aria-orientation="vertical"
        >
          {TABS.map((t) => (
            <button
              key={t.id}
              id={`settings-tab-${t.id}`}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              aria-controls={`settings-panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              onClick={() => setTab(t.id)}
                onKeyDown={(e) => onTabKeyDown(e)}
              className={`relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent) ${
                tab === t.id
                  ? "text-(--brand-accent-text)"
                  : "text-(--text-secondary) hover:bg-tint/5 hover:text-(--text-primary)"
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
        <div className="animate-enter min-w-0 flex-1 space-y-6">
          {/* Mobile Tab Bar */}
          <div
            className="grid grid-cols-2 gap-1 rounded-xl border border-tint/5 bg-(--bg-surface) shadow-[var(--card-shadow)] p-1 md:hidden"
            role="tablist"
            aria-label="Settings sections"
            aria-orientation="horizontal"
          >
            {TABS.map((t) => (
              <button
                key={t.id}
                id={`settings-tab-mobile-${t.id}`}
                type="button"
                role="tab"
                aria-selected={tab === t.id}
                aria-controls={`settings-panel-${t.id}`}
                tabIndex={tab === t.id ? 0 : -1}
                onClick={() => setTab(t.id)}
                onKeyDown={(e) => onTabKeyDown(e)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent) ${
                  tab === t.id ? "bg-(--brand-accent)/10 text-(--brand-accent-text)" : "text-(--text-tertiary)"
                }`}
              >
                <t.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t.label}
              </button>
            ))}
          </div>

          {tab === "profile" && (
            <div role="tabpanel" id="settings-panel-profile" aria-labelledby="settings-tab-profile" tabIndex={0}>
              <SettingsProfile />
            </div>
          )}
          {tab === "billing" && (
            <div role="tabpanel" id="settings-panel-billing" aria-labelledby="settings-tab-billing" tabIndex={0}>
              <SettingsBilling />
            </div>
          )}
          {tab === "notifications" && (
            <div role="tabpanel" id="settings-panel-notifications" aria-labelledby="settings-tab-notifications" tabIndex={0}>
              <SettingsNotifications notifications={notifications} onToggle={toggleNotification} />
            </div>
          )}
          {tab === "integrations" && (
            <div role="tabpanel" id="settings-panel-integrations" aria-labelledby="settings-tab-integrations" tabIndex={0}>
              <SettingsIntegrations />
            </div>
          )}
          {tab === "security" && (
            <div role="tabpanel" id="settings-panel-security" aria-labelledby="settings-tab-security" tabIndex={0}>
              <SettingsSecurity />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
