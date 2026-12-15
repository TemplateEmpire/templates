/* DEMO_CONTENT */
/*
 * Settings → Profile panel. Default profile name "Demo User A", title,
 * timezone, and any pre-filled email or contact strings are placeholder
 * content. Replace with empty defaults or real account data wired to
 * your backend before publishing. See DEMO_CONTENT.md for the full
 * checklist.
 *
 * Language & region card lists the 12 supported output languages and so
 * substantiates the "Twelve languages, one voice" marketing claim
 * (features.tsx, statement.tsx). When developers customise the supported
 * languages, update SITE_CONFIG.marketing copy in lockstep.
 */
"use client";

import { ChevronDown } from "lucide-react";
import { SUPPORTED_LANGUAGES } from "@/lib/supported-languages";

export function SettingsProfile() {
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
        <h2 className="mb-4 font-semibold text-(--text-primary)">Personal Information</h2>
        <div className="mb-6 flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-(--brand-accent)/20 text-xl font-bold text-(--brand-accent-text)">
            DA
          </div>
          <div>
            <button type="button" className="rounded-xl border border-(--glass-10) px-3 py-1.5 text-xs font-medium text-(--text-secondary) hover:border-(--glass-20)">
              Change Photo
            </button>
            <p className="mt-1 text-xs text-(--text-tertiary)">JPG, PNG, or WebP. Max 2 MB.</p>
          </div>
        </div>
        <form onSubmit={(e) => e.preventDefault()} className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="prof-first" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">First name</label>
            <input id="prof-first" type="text" defaultValue="Demo" className="w-full rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)" />
          </div>
          <div>
            <label htmlFor="prof-last" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Last name</label>
            <input id="prof-last" type="text" defaultValue="User A" className="w-full rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prof-email" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Email</label>
            <input id="prof-email" type="email" defaultValue="demo.user.a@example.test" className="w-full rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prof-bio" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Bio</label>
            <textarea id="prof-bio" rows={3} defaultValue="Product design lead focused on AI-assisted content workflows." className="w-full resize-none rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)" />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="prof-timezone" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Timezone</label>
            <div className="relative">
              <select id="prof-timezone" defaultValue="US/Eastern" className="w-full appearance-none rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus:outline-none">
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
            <button type="submit" className="rounded-xl bg-(--brand-accent) px-4 py-2.5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)">
              Save Changes
            </button>
          </div>
        </form>
      </div>

      <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-6">
        <div className="mb-4 flex items-baseline justify-between gap-3">
          <h2 className="font-semibold text-(--text-primary)">Language &amp; region</h2>
          <span className="text-xs text-(--text-tertiary)" aria-live="polite">{SUPPORTED_LANGUAGES.length} supported languages</span>
        </div>
        <div className="mb-4">
          <label htmlFor="prof-language" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Primary output language</label>
          <div className="relative">
            <select id="prof-language" defaultValue="English (en)" className="w-full appearance-none rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus:outline-none">
              {SUPPORTED_LANGUAGES.map((lang) => (
                <option key={lang}>{lang}</option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute top-1/2 right-3 h-3.5 w-3.5 -translate-y-1/2 text-(--text-tertiary)" />
          </div>
          <p className="mt-1.5 text-xs text-(--text-tertiary)">Brand-voice profile applies across every supported language.</p>
        </div>
        <details className="group rounded-xl border border-(--glass-5) bg-(--bg-elevated)/50 px-4 py-2.5 text-sm">
          <summary className="cursor-pointer list-none text-(--text-secondary) hover:text-(--text-primary) [&amp;::-webkit-details-marker]:hidden">
            <span className="inline-flex items-center gap-2">
              <ChevronDown className="h-3.5 w-3.5 transition-transform group-open:rotate-180" aria-hidden="true" />
              All supported languages
            </span>
          </summary>
          <ul className="mt-3 grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-(--text-tertiary) sm:grid-cols-3">
            {SUPPORTED_LANGUAGES.map((lang) => (
              <li key={lang} className="font-mono">{lang}</li>
            ))}
          </ul>
        </details>
      </div>

      <div className="rounded-2xl border border-severity-error/20 bg-(--bg-surface) p-6">
        <h2 className="mb-2 font-semibold text-severity-error">Danger Zone</h2>
        <p className="mb-4 text-sm text-(--text-tertiary)">Permanently delete your account and all data. This action cannot be undone.</p>
        <button type="button" className="rounded-xl border border-severity-error/30 px-4 py-2 text-sm font-medium text-severity-error transition-colors hover:bg-severity-error/10">
          Delete Account
        </button>
      </div>
    </div>
  );
}
