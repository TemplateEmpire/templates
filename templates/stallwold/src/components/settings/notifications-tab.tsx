'use client';

import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

interface NotifPref {
  type: string;
  label: string;
  emailEnabled: boolean;
  inAppEnabled: boolean;
}

interface NotificationsTabProps {
  prefs: NotifPref[];
  onToggle: (type: string, field: 'emailEnabled' | 'inAppEnabled', value: boolean) => void;
}

export function NotificationsTab({ prefs, onToggle }: NotificationsTabProps) {
  return (
    <div className="rounded-xl border border-border bg-card">
      {prefs.map((p, i) => (
        <div
          key={p.type}
          className={`flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between px-4 py-4 ${
            i < prefs.length - 1 ? 'border-b border-border/50' : ''
          }`}
        >
          <div>
            <p className="text-sm font-medium capitalize text-foreground">{p.label ?? p.type}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4 sm:gap-6">
            <div className="flex items-center gap-2">
              <Label htmlFor={`${p.type}-email`} className="text-xs text-muted-foreground">
                Email
              </Label>
              <Switch
                id={`${p.type}-email`}
                checked={p.emailEnabled}
                onCheckedChange={(v) => onToggle(p.type, 'emailEnabled', v as boolean)}
              />
            </div>
            <div className="flex items-center gap-2">
              <Label htmlFor={`${p.type}-app`} className="text-xs text-muted-foreground">
                In-app
              </Label>
              <Switch
                id={`${p.type}-app`}
                checked={p.inAppEnabled}
                onCheckedChange={(v) => onToggle(p.type, 'inAppEnabled', v as boolean)}
              />
            </div>
          </div>
        </div>
      ))}
      {prefs.length === 0 && (
        <p className="px-4 py-8 text-center text-sm text-muted-foreground">
          No notification preferences configured.
        </p>
      )}
    </div>
  );
}
