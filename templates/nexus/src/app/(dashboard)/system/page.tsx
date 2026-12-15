import { SystemSettingsView } from '@/components/settings/system-settings-view';
import { Breadcrumbs } from '@/components/layout/breadcrumbs';

export const metadata = {
  title: 'System Settings',
  description: 'Application-wide configuration and feature flags.',
};

export default function SystemPage() {
  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'System settings' }]} />
      <div>
        <h1 className="font-display text-2xl tracking-tight">
          System Settings
        </h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Application-wide configuration. Changes write to the audit log.
          User-scoped preferences live under{' '}
          <code className="ml-0.5 font-mono text-xs">/settings</code>.
        </p>
      </div>
      <SystemSettingsView />
    </div>
  );
}
