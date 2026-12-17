"use client";

import { Building2, ArrowRight, ArrowLeft } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

interface RegisterWorkspaceStepProps {
  onNext: () => void;
  onBack: () => void;
}

export function RegisterWorkspaceStep({ onNext, onBack }: RegisterWorkspaceStepProps) {
  return (
    <div>
      <h3 className="mb-1 text-lg font-semibold text-(--text-primary)">Set up your workspace</h3>
      <p className="mb-6 text-sm text-(--text-tertiary)">This is where your team will collaborate.</p>
      <form onSubmit={(e) => { e.preventDefault(); onNext(); }} className="space-y-4">
        <div>
          <label htmlFor="ws-name" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Workspace name</label>
          <div className="relative">
            <Building2 className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
            <input id="ws-name" type="text" placeholder="Acme Inc." className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)" />
          </div>
        </div>
        <div>
          <label htmlFor="ws-url" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Workspace URL</label>
          <div className="flex items-center rounded-xl border border-tint/10 bg-(--bg-elevated)">
            <span className="border-r border-tint/10 px-3 py-2.5 text-sm text-(--text-tertiary)">{SITE_CONFIG.name.toLowerCase()}.app/</span>
            <input id="ws-url" type="text" placeholder="acme" className="w-full bg-transparent px-3 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent) rounded-r-xl" />
          </div>
        </div>
        <div>
          <label htmlFor="ws-size" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Team size</label>
          <select id="ws-size" className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)">
            <option value="1-5">Just me / 1-5 people</option>
            <option value="6-20">6-20 people</option>
            <option value="21-100">21-100 people</option>
            <option value="100+">100+ people</option>
          </select>
        </div>
        <div>
          <label htmlFor="ws-industry" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Industry</label>
          <select id="ws-industry" className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)">
            <option value="">Select industry...</option>
            <option>Technology</option>
            <option>Marketing &amp; Advertising</option>
            <option>Media &amp; Publishing</option>
            <option>Education</option>
            <option>Healthcare</option>
            <option>Finance</option>
            <option>Other</option>
          </select>
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={onBack} className="flex items-center justify-center gap-2 rounded-xl border border-tint/10 px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-tint/20">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button type="submit" className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover)">
            Continue <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      </form>
    </div>
  );
}

