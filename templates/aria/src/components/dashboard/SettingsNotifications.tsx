"use client";

import { Mail, Smartphone } from "lucide-react";
import { NOTIFICATION_PREFS } from "./settings-data";

interface SettingsNotificationsProps {
  notifications: Record<string, boolean>;
  onToggle: (id: string) => void;
}

function NotificationGroup({
  channel, icon: Icon, title, notifications, onToggle,
}: {
  channel: string;
  icon: typeof Mail;
  title: string;
  notifications: Record<string, boolean>;
  onToggle: (id: string) => void;
}) {
  return (
    <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
      <div className="mb-4 flex items-center gap-2">
        <Icon className="h-4 w-4 text-(--text-tertiary)" />
        <h2 className="font-semibold text-(--text-primary)">{title}</h2>
      </div>
      <div className="space-y-3">
        {NOTIFICATION_PREFS.filter((n) => n.channel === channel).map((n) => (
          <div key={n.id} className="flex items-center gap-3 rounded-xl border border-(--glass-5) bg-(--bg-elevated) p-4">
            <div className="flex-1">
              <p id={`${n.id}-notification-label`} className="text-sm font-medium text-(--text-primary)">{n.label}</p>
              <p className="text-xs text-(--text-tertiary)">{n.desc}</p>
            </div>
            <button
              type="button"
              onClick={() => onToggle(n.id)}
              className="relative flex min-h-11 min-w-11 items-center justify-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
              role="switch"
              aria-checked={notifications[n.id]}
              aria-labelledby={`${n.id}-notification-label`}
            >
              <span className={`relative h-6 w-11 rounded-full transition-colors ${notifications[n.id] ? "bg-(--brand-accent)" : "bg-(--glass-10)"}`} aria-hidden="true">
                <span className={`absolute top-0.5 left-0.5 h-5 w-5 rounded-full bg-(--toggle-knob) transition-transform ${notifications[n.id] ? "translate-x-5" : ""}`} />
              </span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export function SettingsNotifications({ notifications, onToggle }: SettingsNotificationsProps) {
  return (
    <div className="space-y-6">
      <NotificationGroup channel="email" icon={Mail} title="Email Notifications" notifications={notifications} onToggle={onToggle} />
      <NotificationGroup channel="push" icon={Smartphone} title="Push Notifications" notifications={notifications} onToggle={onToggle} />
    </div>
  );
}
