"use client";

import { Save } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function AgencyProfileForm() {
  return (
    <form onSubmit={(e) => e.preventDefault()} className="space-y-4" noValidate>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="s-agency" className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
            Agency name
          </label>
          <input
            id="s-agency"
            type="text"
            defaultValue="Leasemoor Realty Group"
            className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
            style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
          />
        </div>
        <div>
          <label htmlFor="s-license" className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
            License number
          </label>
          <input
            id="s-license"
            type="text"
            defaultValue="RE-2024-08471"
            className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
            style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
          />
        </div>
        <div>
          <label htmlFor="s-phone" className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
            Phone
          </label>
          <input
            id="s-phone"
            type="tel"
            autoComplete="tel"
            defaultValue="+1 (415) 813-0199"
            className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
            style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
          />
        </div>
        <div>
          <label htmlFor="s-city" className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
            City / Market
          </label>
          <input
            id="s-city"
            type="text"
            defaultValue="San Francisco, CA"
            className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none"
            style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
          />
        </div>
      </div>
      <div>
        <label htmlFor="s-bio" className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-secondary)" }}>
          Agency bio
        </label>
        <textarea
          id="s-bio"
          rows={3}
          defaultValue="Boutique real estate agency specialising in SF Bay Area residential and commercial properties."
          className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none resize-none"
          style={{ background: "var(--bg-elevated)", borderColor: "var(--scrim-white-10)", color: "var(--text-primary)" }}
        />
      </div>
      <Button type="submit" size="sm">
        <Save size={14} aria-hidden="true" />
        Save profile
      </Button>
    </form>
  );
}
