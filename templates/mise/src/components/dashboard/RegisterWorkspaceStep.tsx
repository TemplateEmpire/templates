"use client";

import { useCallback, useRef, useState } from "react";
import { Building2, ArrowRight, ArrowLeft } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site-config";

/* Lowercase letters, digits, hyphens. No leading/trailing hyphen. 2-32 chars.
   The trailing group is non-optional so a single character (e.g. "a") fails
   validation as documented. Conservative client-side gate; the real
   uniqueness/reservation check belongs in the auth/workspace provider on
   the server side. */
const SLUG_RE = /^[a-z0-9][a-z0-9-]{0,30}[a-z0-9]$/;

type WorkspaceField = "name" | "slug" | null;
const WORKSPACE_ERROR_ID = "register-workspace-error";

interface RegisterWorkspaceStepProps {
  onNext: () => void;
  onBack: () => void;
}

export function RegisterWorkspaceStep({ onNext, onBack }: RegisterWorkspaceStepProps) {
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [error, setError] = useState("");
  const [errorField, setErrorField] = useState<WorkspaceField>(null);

  const nameRef = useRef<HTMLInputElement>(null);
  const slugRef = useRef<HTMLInputElement>(null);

  const showFieldError = useCallback((field: Exclude<WorkspaceField, null>, message: string) => {
    setError(message);
    setErrorField(field);
    window.requestAnimationFrame(() => {
      const ref = field === "name" ? nameRef : slugRef;
      ref.current?.focus();
    });
  }, []);

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setError("");
      setErrorField(null);
      if (!name.trim()) { showFieldError("name", "Workspace name is required."); return; }
      if (!slug.trim()) { showFieldError("slug", "Workspace URL is required."); return; }
      if (!SLUG_RE.test(slug.trim())) {
        showFieldError(
          "slug",
          "URL must be 2-32 characters using lowercase letters, numbers, and hyphens, with no leading or trailing hyphen.",
        );
        return;
      }
      onNext();
    },
    [name, slug, onNext, showFieldError],
  );

  return (
    <div>
      <h3 className="mb-1 text-lg font-semibold text-(--text-primary)">Set up your workspace</h3>
      <p className="mb-6 text-sm text-(--text-tertiary)">This is where your team will collaborate.</p>

      {error && (
        <div id={WORKSPACE_ERROR_ID} role="alert" aria-live="assertive" className="mb-4 rounded-xl border border-[var(--severity-error)]/20 bg-[var(--severity-error)]/5 px-4 py-2.5 text-sm text-[var(--severity-error)]">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="ws-name" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Workspace name</label>
          <div className="relative">
            <Building2 className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
            <input
              ref={nameRef}
              id="ws-name"
              type="text"
              autoComplete="organization"
              value={name}
              onChange={(e) => { setName(e.target.value); if (errorField === "name") { setError(""); setErrorField(null); } }}
              aria-invalid={errorField === "name"}
              aria-describedby={errorField === "name" ? WORKSPACE_ERROR_ID : undefined}
              placeholder="Acme Inc."
              className={`w-full rounded-xl border bg-(--bg-elevated) py-2.5 pr-4 pl-10 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) ${
                errorField === "name" ? "border-[var(--severity-error)]/50" : "border-white/10"
              }`}
            />
          </div>
        </div>
        <div>
          <label htmlFor="ws-url" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Workspace URL</label>
          <div className={`flex items-center rounded-xl border bg-(--bg-elevated) ${
            errorField === "slug" ? "border-[var(--severity-error)]/50" : "border-white/10"
          }`}>
            <span className="border-r border-white/10 px-3 py-2.5 text-sm text-(--text-tertiary)">{SITE_CONFIG.name.toLowerCase()}.app/</span>
            <input
              ref={slugRef}
              id="ws-url"
              type="text"
              value={slug}
              onChange={(e) => { setSlug(e.target.value.toLowerCase()); if (errorField === "slug") { setError(""); setErrorField(null); } }}
              aria-invalid={errorField === "slug"}
              aria-describedby={errorField === "slug" ? WORKSPACE_ERROR_ID : undefined}
              placeholder="acme"
              className="w-full bg-transparent px-3 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary)"
            />
          </div>
        </div>
        <div>
          <label htmlFor="ws-size" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Team size</label>
          <select id="ws-size" className="w-full rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary)">
            <option value="1-5">Just me / 1-5 people</option>
            <option value="6-20">6-20 people</option>
            <option value="21-100">21-100 people</option>
            <option value="100+">100+ people</option>
          </select>
        </div>
        <div>
          <label htmlFor="ws-industry" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Industry</label>
          <select id="ws-industry" className="w-full rounded-xl border border-white/10 bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary)">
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
          <button type="button" onClick={onBack} className="flex items-center justify-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-white/20">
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