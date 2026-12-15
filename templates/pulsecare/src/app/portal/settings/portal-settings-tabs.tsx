import type { Dispatch, SetStateAction } from 'react';
import { Clock, ExternalLink, Upload } from 'lucide-react';
import { cn } from '@/lib/utils';

export type PortalCommunicationSettings = {
  emailNotifications: boolean;
  smsNotifications: boolean;
  reminder24hr: boolean;
  reminder2hr: boolean;
  labResultNotifications: boolean;
  dnd: boolean;
  emailAppointments: boolean;
  emailResults: boolean;
  emailBilling: boolean;
  smsAppointments: boolean;
  smsUrgent: boolean;
  pushMessages: boolean;
  pushResults: boolean;
};

const PERSONAL_FIELDS = [
  { label: 'Full Name', value: 'Eleanor Hartman' },
  { label: 'Email', value: 'eleanor.hartman@example.com' },
  { label: 'Phone', value: '(415) 533-0198' },
  { label: 'Date of Birth', value: 'March 14, 1968' },
  { label: 'Address', value: '742 Evergreen Terrace, San Francisco, CA 94110' },
];

type ToggleProps = {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
  description?: string;
};

export function Toggle({ checked, onChange, label, description }: ToggleProps) {
  return (
    <label className="flex items-center justify-between gap-4 py-3 cursor-pointer group">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        {description && <p className="text-xs text-muted-foreground mt-0.5">{description}</p>}
      </div>
      <button
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={(e) => { e.preventDefault(); onChange(!checked); }}
        className={cn(
          'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          checked ? 'bg-primary' : 'bg-muted',
        )}
      >
        <span className={cn(
          'inline-block h-4 w-4 rounded-full bg-white shadow transition-transform',
          checked ? 'translate-x-6' : 'translate-x-1',
        )} />
      </button>
    </label>
  );
}

export function PersonalSettingsTab() {
  return (
    <div className="rounded-xl border border-border bg-card p-6 space-y-5">
      <div>
        <h3 className="font-semibold text-foreground mb-1">Personal Information</h3>
        <p className="text-sm text-muted-foreground">
          For compliance, demographic changes must be verified by your care team.
        </p>
      </div>

      <div className="flex items-center gap-4 mb-2">
        <div className="w-14 h-14 rounded-2xl bg-primary/20 flex items-center justify-center text-primary text-lg font-bold">
          EH
        </div>
        <div>
          <p className="text-sm font-semibold text-foreground">Eleanor Hartman</p>
          <p className="text-xs text-muted-foreground">Patient ID: P-001</p>
        </div>
      </div>

      <div className="divide-y divide-border">
        {PERSONAL_FIELDS.map((field) => (
          <div key={field.label} className="flex items-start justify-between gap-4 py-3">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                {field.label}
              </p>
              <p className="text-sm text-foreground mt-0.5">{field.value}</p>
            </div>
          </div>
        ))}
      </div>

      <button className="inline-flex items-center gap-2 h-9 px-4 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:bg-muted transition-colors">
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        Request update
      </button>

      <div className="border-t border-border pt-5">
        <h4 className="text-sm font-semibold text-foreground mb-3">Emergency Contact</h4>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Name</p>
            <p className="text-sm text-foreground mt-0.5">Robert Hartman</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Relationship</p>
            <p className="text-sm text-foreground mt-0.5">Spouse</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">Phone</p>
            <p className="text-sm text-foreground mt-0.5">(415) 533-0198</p>
          </div>
        </div>
      </div>

      <div className="border-t border-border pt-5">
        <h4 className="text-sm font-semibold text-foreground mb-3">Insurance Card</h4>
        <div className="rounded-xl border-2 border-dashed border-border p-8 text-center hover:border-primary/40 transition-colors cursor-pointer">
          <Upload className="h-6 w-6 text-muted-foreground mx-auto mb-2" aria-hidden="true" />
          <p className="text-sm text-muted-foreground">
            Upload front and back of insurance card
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            PNG, JPG, or PDF up to 5 MB
          </p>
        </div>
      </div>
    </div>
  );
}

export function CommunicationSettingsTab({
  comms,
  setComms,
}: {
  comms: PortalCommunicationSettings;
  setComms: Dispatch<SetStateAction<PortalCommunicationSettings>>;
}) {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="font-semibold text-foreground mb-1">Communication Preferences</h3>
          <p className="text-sm text-muted-foreground mb-4">
            Choose how and when you want to hear from us.
          </p>
          <div className="divide-y divide-border">
            <Toggle checked={comms.emailNotifications} onChange={(v) => setComms((c) => ({ ...c, emailNotifications: v }))} label="Email notifications" description="Appointment confirmations and health updates." />
            <Toggle checked={comms.smsNotifications} onChange={(v) => setComms((c) => ({ ...c, smsNotifications: v }))} label="SMS notifications" description="Time-sensitive alerts via text." />
            <Toggle checked={comms.reminder24hr} onChange={(v) => setComms((c) => ({ ...c, reminder24hr: v }))} label="24-hour reminder" description="Day-before appointment reminder." />
            <Toggle checked={comms.reminder2hr} onChange={(v) => setComms((c) => ({ ...c, reminder2hr: v }))} label="2-hour reminder" description="Shortly before your appointment." />
            <Toggle checked={comms.labResultNotifications} onChange={(v) => setComms((c) => ({ ...c, labResultNotifications: v }))} label="Lab result alerts" description="When new results are available." />
          </div>
        </div>

        <div className="rounded-xl border border-border bg-card p-6">
          <h3 className="font-semibold text-foreground mb-4">Notification Channels</h3>
          <div className="space-y-5">
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Email</p>
              <div className="divide-y divide-border">
                <Toggle checked={comms.emailAppointments} onChange={(v) => setComms((c) => ({ ...c, emailAppointments: v }))} label="Appointments" />
                <Toggle checked={comms.emailResults} onChange={(v) => setComms((c) => ({ ...c, emailResults: v }))} label="Lab results" />
                <Toggle checked={comms.emailBilling} onChange={(v) => setComms((c) => ({ ...c, emailBilling: v }))} label="Billing statements" />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">SMS</p>
              <div className="divide-y divide-border">
                <Toggle checked={comms.smsAppointments} onChange={(v) => setComms((c) => ({ ...c, smsAppointments: v }))} label="Appointment reminders" />
                <Toggle checked={comms.smsUrgent} onChange={(v) => setComms((c) => ({ ...c, smsUrgent: v }))} label="Urgent alerts" />
              </div>
            </div>
            <div>
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-1">Push</p>
              <div className="divide-y divide-border">
                <Toggle checked={comms.pushMessages} onChange={(v) => setComms((c) => ({ ...c, pushMessages: v }))} label="New messages" />
                <Toggle checked={comms.pushResults} onChange={(v) => setComms((c) => ({ ...c, pushResults: v }))} label="Results available" />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <div className="flex items-center gap-2 mb-1">
          <Clock className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
          <h3 className="font-semibold text-foreground">Quiet Hours</h3>
        </div>
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-muted-foreground">
            Pause non-urgent notifications during quiet hours.
          </p>
          <div className="flex items-center gap-3 shrink-0">
            {comms.dnd && (
              <span className="text-xs text-muted-foreground">10:00 PM - 7:00 AM</span>
            )}
            <button
              role="switch"
              aria-checked={comms.dnd}
              aria-label="Do not disturb"
              onClick={() => setComms((c) => ({ ...c, dnd: !c.dnd }))}
              className={cn(
                'relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors',
                comms.dnd ? 'bg-primary' : 'bg-muted',
              )}
            >
              <span className={cn('inline-block h-4 w-4 rounded-full bg-white shadow transition-transform', comms.dnd ? 'translate-x-6' : 'translate-x-1')} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
