"use client";

import { ChevronDown } from "lucide-react";

const SERVICE_TYPES = [
  "Fitness & Wellness",
  "Beauty & Grooming",
  "Pet Services",
  "Home Services",
  "Other",
] as const;

export function SettingsProfile() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-tint/5 bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
        <h2 className="mb-4 font-semibold text-(--text-primary)">Business profile</h2>
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-(--brand-accent)/20 text-xl font-bold text-(--brand-accent-text)">
            JH
          </div>
          <div>
            <button type="button" className="rounded-xl border border-tint/10 px-3 py-1.5 text-xs font-medium text-(--text-secondary) hover:border-tint/20">
              Upload logo
            </button>
            <p className="mt-1 text-xs text-(--text-tertiary)">JPG, PNG, or WebP. Max 2 MB.</p>
          </div>
        </div>
        <form onSubmit={(e) => e.preventDefault()} className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="biz-name" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Business name</label>
            <input id="biz-name" type="text" defaultValue="Jane's Holistic Wellness" className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary)" />
          </div>
          <div>
            <label htmlFor="biz-owner" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Owner name</label>
            <input id="biz-owner" type="text" defaultValue="Jane Smith" className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary)" />
          </div>
          <div>
            <label htmlFor="biz-email" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Contact email</label>
            <input id="biz-email" type="email" defaultValue="jane@janewellness.co.uk" className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary)" />
          </div>
          <div>
            <label htmlFor="biz-type" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Service type</label>
            <div className="relative">
              <select id="biz-type" defaultValue="Fitness & Wellness" className="w-full appearance-none rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary)">
                {SERVICE_TYPES.map((t) => <option key={t}>{t}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-(--text-tertiary)" />
            </div>
          </div>
          <div>
            <label htmlFor="biz-location" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Location</label>
            <input id="biz-location" type="text" defaultValue="London, UK" className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary)" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="biz-bio" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">About your business</label>
            <textarea id="biz-bio" rows={3} defaultValue="Professional massage therapy and wellness services in central London. Specialising in deep tissue, sports, and aromatherapy treatments." className="w-full resize-none rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary)" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="biz-slug" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Booking page URL</label>
            <div className="flex items-center rounded-xl border border-tint/10 bg-(--bg-elevated)">
              <span className="border-r border-tint/10 px-3 py-2.5 text-sm text-(--text-tertiary)">tendholt.example/book/</span>
              <input id="biz-slug" type="text" defaultValue="jane-wellness" className="w-full bg-transparent px-3 py-2.5 text-sm text-(--text-primary)" />
            </div>
          </div>
          <div>
            <label htmlFor="biz-timezone" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Timezone</label>
            <div className="relative">
              <select id="biz-timezone" defaultValue="Europe/London" className="w-full appearance-none rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary)">
                <option>Europe/London</option>
                <option>Europe/Dublin</option>
                <option>US/Eastern</option>
                <option>US/Pacific</option>
                <option>Australia/Sydney</option>
              </select>
              <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-(--text-tertiary)" />
            </div>
          </div>
          <div className="sm:col-span-2">
            <button type="submit" className="rounded-xl bg-(--brand-accent) px-4 py-2.5 text-sm font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover)">
              Save changes
            </button>
          </div>
        </form>
      </div>
      <div className="rounded-2xl border border-[var(--severity-error)]/20 bg-(--bg-surface) p-6">
        <h2 className="mb-2 font-semibold text-[var(--severity-error)]">Danger zone</h2>
        <p className="mb-4 text-sm text-(--text-tertiary)">Permanently delete your Tendholt account and all data. This action cannot be undone.</p>
        <button type="button" className="rounded-xl border border-[var(--severity-error)]/30 px-4 py-2 text-sm font-medium text-[var(--severity-error)] transition-colors hover:bg-[var(--severity-error)]/10">
          Delete account
        </button>
      </div>
    </div>
  );
}
