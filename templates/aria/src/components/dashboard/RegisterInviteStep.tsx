/* DEMO_CONTENT */
/*
 * Registration step 3: invite teammates. Default placeholder emails
 * and copy ("teammate@example.test", etc.) are demo content; replace
 * before publishing. See DEMO_CONTENT.md for the full checklist.
 */
"use client";

import { useCallback, useRef, useState } from "react";
import { User, ArrowRight, ArrowLeft, Loader2 } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const INVITE_ERROR_ID = "register-invite-error";
const SLOTS = [1, 2, 3] as const;

interface RegisterInviteStepProps {
  loading: boolean;
  onLaunch: (e: React.FormEvent) => void;
  onBack: () => void;
}

export function RegisterInviteStep({ loading, onLaunch, onBack }: RegisterInviteStepProps) {
  const [emails, setEmails] = useState<Record<number, string>>({});
  const [error, setError] = useState("");
  const [errorSlot, setErrorSlot] = useState<number | null>(null);
  const inputRefs = useRef<Record<number, HTMLInputElement | null>>({});

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      setErrorSlot(null);
      /* Teammate emails are optional ("Skip for now" is the bypass). Only
         validate slots the user actually filled. */
      for (const slot of SLOTS) {
        const value = (emails[slot] ?? "").trim();
        if (value && !EMAIL_RE.test(value)) {
          setError(`Teammate ${slot}: enter a valid email address or leave blank.`);
          setErrorSlot(slot);
          window.requestAnimationFrame(() => inputRefs.current[slot]?.focus());
          return;
        }
      }
      onLaunch(e);
    },
    [emails, onLaunch],
  );

  return (
    <div>
      <h3 className="mb-1 text-lg font-semibold text-(--text-primary)">Invite your team</h3>
      <p className="mb-6 text-sm text-(--text-tertiary)">Add teammates to get the most out of {SITE_CONFIG.name}. You can always do this later.</p>

      {error && (
        <div id={INVITE_ERROR_ID} role="alert" aria-live="assertive" className="mb-4 rounded-xl border border-[var(--severity-error)]/20 bg-[var(--severity-error)]/5 px-4 py-2.5 text-sm text-[var(--severity-error)]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        {SLOTS.map((n) => (
          <div key={n}>
            <label htmlFor={`invite-${n}`} className="mb-1.5 block text-sm font-medium text-(--text-secondary)">
              Teammate {n}
            </label>
            <div className="relative">
              <User className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
              <input
                ref={(el) => { inputRefs.current[n] = el; }}
                id={`invite-${n}`}
                type="email"
                autoComplete="email"
                value={emails[n] ?? ""}
                onChange={(e) => {
                  setEmails((prev) => ({ ...prev, [n]: e.target.value }));
                  if (errorSlot === n) { setError(""); setErrorSlot(null); }
                }}
                aria-invalid={errorSlot === n}
                aria-describedby={errorSlot === n ? INVITE_ERROR_ID : undefined}
                placeholder="teammate@example.test"
                className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent) ${
                  errorSlot === n ? "border-[var(--severity-error)]/50" : "border-(--glass-10)"
                }`}
              />
            </div>
          </div>
        ))}
        <div className="flex gap-3">
          <button type="button" onClick={onBack} className="flex min-h-11 items-center justify-center gap-2 rounded-xl border border-(--glass-10) px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-(--glass-20)">
            <ArrowLeft className="h-4 w-4" /> Back
          </button>
          <button
            type="submit"
            disabled={loading}
            className="flex flex-1 min-h-11 items-center justify-center gap-2 rounded-xl bg-(--brand-accent) py-2.5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover) disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating workspace…
              </>
            ) : (
              <>Launch Workspace <ArrowRight className="h-4 w-4" /></>
            )}
          </button>
        </div>
        {/* "Skip for now" bypasses validation by design. Empty teammate
            slots are an explicit user choice, not an error. */}
        <button type="button" onClick={onLaunch} disabled={loading} className="flex min-h-11 w-full items-center justify-center py-1 text-center text-sm text-(--text-tertiary) hover:text-(--text-secondary) disabled:opacity-60">
          Skip for now
        </button>
      </form>
    </div>
  );
}
