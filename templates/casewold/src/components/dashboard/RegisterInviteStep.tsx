"use client";

import { User, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";

interface RegisterInviteStepProps {
  loading: boolean;
  onLaunch: (e: React.FormEvent) => void;
  onBack: () => void;
}

export function RegisterInviteStep({ loading, onLaunch, onBack }: RegisterInviteStepProps) {
  return (
    <div>
      <h3 className="mb-1 text-lg font-semibold text-(--text-primary)">Invite your team</h3>
      <p className="mb-6 text-sm text-(--text-tertiary)">Add teammates to get the most out of your workspace. You can always do this later.</p>
      <form onSubmit={onLaunch} className="space-y-4">
        {[1, 2, 3].map((n) => (
          <div key={n}>
            <label htmlFor={`invite-${n}`} className="mb-1.5 block text-sm font-medium text-(--text-secondary)">
              Teammate {n}
            </label>
            <div className="relative">
              <User className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
              <input id={`invite-${n}`} type="email" placeholder="teammate@example.com" className="w-full rounded-xl border border-tint/10 bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent)" />
            </div>
          </div>
        ))}
        <div className="flex gap-3">
          <button type="button" onClick={onBack} className="flex items-center justify-center gap-2 rounded-xl border border-tint/10 px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-tint/20">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating workspace...
              </>
            ) : (
              <>Launch Workspace <ArrowRight className="h-4 w-4" /></>
            )}
          </button>
        </div>
        <button type="button" onClick={onLaunch} className="w-full min-h-8 py-1.5 text-center text-sm text-(--text-tertiary) hover:text-(--text-secondary)">
          Skip for now
        </button>
      </form>
    </div>
  );
}

