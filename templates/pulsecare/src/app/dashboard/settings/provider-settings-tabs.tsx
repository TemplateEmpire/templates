import type { Dispatch, SetStateAction } from 'react';
import { Download, Save, Trash2 } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { cn } from '@/lib/utils';

export type ProviderProfileSettings = {
  name: string;
  email: string;
  phone: string;
  specialty: string;
  license: string;
  npi: string;
  dea: string;
  certifications: string;
  languages: string;
  bio: string;
};

export type ProviderPrivacySettings = {
  dataSharing: boolean;
  analytics: boolean;
  thirdParty: boolean;
  researchConsent: boolean;
  shareReferring: boolean;
  allowResearchData: boolean;
  clinicalTrialMatching: boolean;
  twoFactor: boolean;
};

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
        <span className={cn('inline-block h-4 w-4 rounded-full bg-white shadow transition-transform', checked ? 'translate-x-6' : 'translate-x-1')} />
      </button>
    </label>
  );
}

export function ProfileSettingsTab({
  profile,
  setProfile,
}: {
  profile: ProviderProfileSettings;
  setProfile: Dispatch<SetStateAction<ProviderProfileSettings>>;
}) {
  return (
    <div className="space-y-5">
      <div className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div>
          <h2 className="font-semibold text-foreground mb-1">Profile Information</h2>
          <p className="text-sm text-muted-foreground">Update your clinical profile and contact details.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-primary/20 flex items-center justify-center text-primary text-xl font-bold">SC</div>
          <button className="h-9 px-4 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors">
            Change avatar
          </button>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {([
            { id: 'pf-name', label: 'Full Name', key: 'name' as const },
            { id: 'pf-email', label: 'Email Address', key: 'email' as const },
            { id: 'pf-phone', label: 'Phone', key: 'phone' as const },
            { id: 'pf-specialty', label: 'Specialty', key: 'specialty' as const },
          ] as const).map(({ id, label, key }) => (
            <div key={id}>
              <label htmlFor={id} className="block text-sm font-medium text-foreground mb-1">{label}</label>
              <input
                id={id}
                className="flex h-11 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
                value={profile[key]}
                onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div>
          <h2 className="font-semibold text-foreground mb-1">Credentials & Licensing</h2>
          <p className="text-sm text-muted-foreground">Medical license, NPI, and DEA registration details.</p>
        </div>
        <div className="grid sm:grid-cols-3 gap-4">
          {([
            { id: 'pf-license', label: 'Medical License Number', key: 'license' as const },
            { id: 'pf-npi', label: 'NPI Number', key: 'npi' as const },
            { id: 'pf-dea', label: 'DEA Number', key: 'dea' as const },
          ] as const).map(({ id, label, key }) => (
            <div key={id}>
              <label htmlFor={id} className="block text-sm font-medium text-foreground mb-1">{label}</label>
              <input
                id={id}
                className="flex h-11 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors font-mono"
                value={profile[key]}
                onChange={(e) => setProfile((p) => ({ ...p, [key]: e.target.value }))}
              />
            </div>
          ))}
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="pf-certs" className="block text-sm font-medium text-foreground mb-1">Board Certifications</label>
            <input
              id="pf-certs"
              className="flex h-11 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
              value={profile.certifications}
              onChange={(e) => setProfile((p) => ({ ...p, certifications: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="pf-languages" className="block text-sm font-medium text-foreground mb-1">Languages</label>
            <input
              id="pf-languages"
              className="flex h-11 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
              value={profile.languages}
              onChange={(e) => setProfile((p) => ({ ...p, languages: e.target.value }))}
            />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 space-y-4">
        <div>
          <h2 className="font-semibold text-foreground mb-1">Bio / About</h2>
          <p className="text-sm text-muted-foreground">A brief professional summary visible to patients and colleagues.</p>
        </div>
        <textarea
          id="pf-bio"
          aria-label="Bio / About"
          rows={4}
          className="flex w-full rounded-lg border border-input bg-input px-3 py-2.5 text-sm text-foreground placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring resize-none transition-colors"
          value={profile.bio}
          onChange={(e) => setProfile((p) => ({ ...p, bio: e.target.value }))}
        />
        <button className="inline-flex items-center gap-2 h-11 px-6 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 transition-colors">
          <Save className="h-4 w-4" aria-hidden="true" />
          Save changes
        </button>
      </div>
    </div>
  );
}

export function PrivacySettingsTab({
  privacy,
  setPrivacy,
  phiAccessLevel,
  setPhiAccessLevel,
  sessionTimeout,
  setSessionTimeout,
}: {
  privacy: ProviderPrivacySettings;
  setPrivacy: Dispatch<SetStateAction<ProviderPrivacySettings>>;
  phiAccessLevel: string;
  setPhiAccessLevel: Dispatch<SetStateAction<string>>;
  sessionTimeout: string;
  setSessionTimeout: Dispatch<SetStateAction<string>>;
}) {
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border bg-card p-6 space-y-5">
        <div>
          <h2 className="font-semibold text-foreground mb-1">PHI Access & Security</h2>
          <p className="text-sm text-muted-foreground">Control access levels and session security for protected health information.</p>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="phi-access" className="block text-sm font-medium text-foreground mb-1">PHI Access Level</label>
            <select
              id="phi-access"
              className="flex h-11 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
              value={phiAccessLevel}
              onChange={(e) => setPhiAccessLevel(e.target.value)}
            >
              <option value="full">Full Access</option>
              <option value="readonly">Read Only</option>
              <option value="restricted">Restricted</option>
            </select>
          </div>
          <div>
            <label htmlFor="session-timeout" className="block text-sm font-medium text-foreground mb-1">Session Timeout</label>
            <select
              id="session-timeout"
              className="flex h-11 w-full rounded-lg border border-input bg-input px-3 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring transition-colors"
              value={sessionTimeout}
              onChange={(e) => setSessionTimeout(e.target.value)}
            >
              <option value="5">5 minutes</option>
              <option value="15">15 minutes</option>
              <option value="30">30 minutes</option>
            </select>
          </div>
        </div>
        <div className="divide-y divide-border">
          <Toggle checked={privacy.twoFactor} onChange={(v) => setPrivacy((p) => ({ ...p, twoFactor: v }))} label="Two-factor authentication" description="Require a second verification step when signing in." />
        </div>
        <button className="text-sm text-primary underline hover:text-primary/80 transition-colors">
          View audit log
        </button>
      </div>

      <div className="rounded-xl border border-border bg-card p-6">
        <h2 className="font-semibold text-foreground mb-1">Data Sharing Preferences</h2>
        <p className="text-sm text-muted-foreground mb-4">Control how your data is shared and used on {SITE_CONFIG.name}.</p>
        <div className="divide-y divide-border">
          <Toggle checked={privacy.shareReferring} onChange={(v) => setPrivacy((p) => ({ ...p, shareReferring: v }))} label="Share with referring providers" description="Allow referring physicians to access relevant patient records." />
          <Toggle checked={privacy.allowResearchData} onChange={(v) => setPrivacy((p) => ({ ...p, allowResearchData: v }))} label="Allow research data use" description="De-identified data may be used for clinical research studies." />
          <Toggle checked={privacy.clinicalTrialMatching} onChange={(v) => setPrivacy((p) => ({ ...p, clinicalTrialMatching: v }))} label="Enable clinical trial matching" description="Match eligible patients with relevant clinical trials." />
          <Toggle checked={privacy.dataSharing} onChange={(v) => setPrivacy((p) => ({ ...p, dataSharing: v }))} label="Share de-identified data for outcomes" description="Helps improve clinical outcomes. Data is fully anonymized." />
          <Toggle checked={privacy.analytics} onChange={(v) => setPrivacy((p) => ({ ...p, analytics: v }))} label="Usage analytics" description="Help us improve the product with anonymous usage data." />
          <Toggle checked={privacy.thirdParty} onChange={(v) => setPrivacy((p) => ({ ...p, thirdParty: v }))} label="Third-party integrations" description="Allow data sharing with approved EHR partners." />
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card p-6 space-y-3">
        <h2 className="font-semibold text-foreground">Data Management</h2>
        <button className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors">
          <Download className="h-4 w-4" aria-hidden="true" />
          Download my data
        </button>
      </div>

      <div className="rounded-xl border border-destructive/30 bg-destructive/5 p-6">
        <h2 className="font-semibold text-destructive mb-1">Danger Zone</h2>
        <p className="text-sm text-muted-foreground mb-4">Permanently delete your account and all associated data. This action cannot be undone.</p>
        <button className="inline-flex items-center gap-2 h-11 px-5 rounded-lg border border-destructive text-destructive text-sm font-semibold hover:bg-destructive/10 transition-colors">
          <Trash2 className="h-4 w-4" aria-hidden="true" />
          Delete account
        </button>
      </div>
    </div>
  );
}
