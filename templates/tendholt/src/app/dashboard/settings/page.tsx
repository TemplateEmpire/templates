/* DEMO_CONTENT
 * This settings page contains sample UI for demonstration purposes.
 * Wire up to your real settings/account management before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Check } from "lucide-react";
import { TABS, NOTIFICATION_PREFS } from "@/components/dashboard/settings-data";
import type { TabId } from "@/components/dashboard/settings-data";
import { SettingsProfile } from "@/components/dashboard/SettingsProfile";
import { SettingsBilling } from "@/components/dashboard/SettingsBilling";
import { SettingsNotifications } from "@/components/dashboard/SettingsNotifications";
import { SettingsIntegrations } from "@/components/dashboard/SettingsIntegrations";
import { SettingsSecurity } from "@/components/dashboard/SettingsSecurity";
import { SettingsHours } from "@/components/dashboard/SettingsHours";
import { SettingsStaff } from "@/components/dashboard/SettingsStaff";

export default function SettingsPage() {
  const [tab, setTab] = useState<TabId>("business");
  const [notifications, setNotifications] = useState(() =>
    Object.fromEntries(NOTIFICATION_PREFS.map((n) => [n.id, n.enabled]))
  );
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggleNotification = (id: string) => {
    setNotifications((prev) => ({ ...prev, [id]: !prev[id] }));
  };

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
        <nav className="animate-enter hidden w-48 shrink-0 space-y-1 md:block">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`relative flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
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
              <t.icon className="relative z-10 h-4 w-4" />
              <span className="relative z-10">{t.label}</span>
            </button>
          ))}
        </nav>

        {/* Content */}
        <div className="animate-enter min-w-0 flex-1 space-y-6">
          {/* Mobile Tab Bar */}
          <div className="grid grid-cols-2 gap-1 rounded-xl border border-tint/5 bg-(--bg-surface) shadow-[var(--card-shadow)] p-1 md:hidden">
            {TABS.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-2.5 text-xs font-medium transition-colors ${
                  tab === t.id ? "bg-(--brand-accent)/10 text-(--brand-accent-text)" : "text-(--text-tertiary)"
                }`}
              >
                <t.icon className="h-4 w-4 shrink-0" />
                {t.label}
              </button>
            ))}
          </div>

          {tab === "business" && <SettingsProfile />}
          {tab === "hours" && <SettingsHours />}
          {tab === "staff" && <SettingsStaff />}
          {tab === "billing" && <SettingsBilling />}
          {tab === "notifications" && <SettingsNotifications notifications={notifications} onToggle={toggleNotification} />}
          {tab === "integrations" && <SettingsIntegrations />}
          {tab === "security" && <SettingsSecurity />}
        </div>
      </div>
    </div>
  );
}
