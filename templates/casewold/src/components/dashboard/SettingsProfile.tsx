/* DEMO_CONTENT
 * Replace the demo user details below (name, email, bio, avatar initials)
 * with your own placeholder values before publishing.
 * See DEMO_CONTENT.md for the full inventory.
 */
"use client";

import { ChevronDown } from "lucide-react";

export function SettingsProfile() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-tint/5 bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
        <h2 className="mb-4 font-semibold text-(--text-primary)">Personal Information</h2>
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-(--brand-accent)/20 text-xl font-bold text-(--brand-accent-text)">
            JS
          </div>
          <div>
            <button type="button" className="min-h-8 min-w-[80px] rounded-xl border border-tint/10 px-3 py-1.5 text-xs font-medium text-(--text-secondary) hover:border-tint/20">
              Change Photo
            </button>
            <p className="mt-1 text-xs text-(--text-tertiary)">JPG, PNG, or WebP. Max 2 MB.</p>
          </div>
        </div>
        <form onSubmit={(e) => e.preventDefault()} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-first" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">First name</label>
            <input id="prof-first" type="text" defaultValue="Jane" className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)" />
          </div>
          <div>
            <label htmlFor="prof-last" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Last name</label>
            <input id="prof-last" type="text" defaultValue="Smith" className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prof-email" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Email</label>
            <input id="prof-email" type="email" defaultValue="jane@example.com" className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prof-bio" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Bio</label>
            <textarea id="prof-bio" rows={3} defaultValue="Senior associate at the firm. Specialising in commercial litigation and corporate advisory." className="w-full resize-none rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prof-timezone" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Timezone</label>
            <div className="relative">
              <select id="prof-timezone" defaultValue="US/Eastern" className="w-full appearance-none rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)">
                <option>US/Eastern</option>
                <option>US/Pacific</option>
                <option>Europe/London</option>
                <option>Europe/Berlin</option>
                <option>Asia/Tokyo</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-(--text-tertiary)" />
            </div>
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="rounded-xl bg-(--brand-accent) px-4 py-2.5 text-sm font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover)">
              Save Changes
            </button>
          </div>
        </form>
      </div>
      <div className="rounded-2xl [border:1px_solid_color-mix(in_srgb,var(--severity-error)_20%,transparent)] bg-(--bg-surface) p-6">
        <h2 className="mb-2 font-semibold text-[var(--severity-error)]">Danger Zone</h2>
        <p className="mb-4 text-sm text-(--text-tertiary)">Permanently delete your account and all data. This action cannot be undone.</p>
        <button type="button" className="rounded-xl [border:1px_solid_color-mix(in_srgb,var(--severity-error)_30%,transparent)] px-4 py-2 text-sm font-medium text-[var(--severity-error)] transition-colors hover:[background:color-mix(in_srgb,var(--severity-error)_10%,transparent)]">
          Delete Account
        </button>
      </div>
    </div>
  );
}

