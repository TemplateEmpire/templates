/* DEMO_CONTENT */
/*
 * Sample "install skill" form on /dashboard/agents. Default placeholder
 * skill path, description, and example URLs are demo content. Replace
 * before wiring to a real skill registry. See DEMO_CONTENT.md for the
 * full checklist.
 */
"use client";

import { forwardRef, useEffect, useRef } from "react";
import { Plus } from "lucide-react";

interface AddSkillFormProps {
  onClose: () => void;
}

export function AddSkillForm({ onClose }: AddSkillFormProps) {
  const skillUrlRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    skillUrlRef.current?.focus();
  }, []);

  return (
    <div className="rounded-2xl border border-(--brand-accent)/30 bg-(--bg-surface) p-6">
      <h2 className="mb-4 font-semibold text-(--text-primary)">Install Skill</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="skill-url" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Skill Path or URL</label>
          <input
            ref={skillUrlRef}
            id="skill-url"
            type="text"
            placeholder="e.g. ~/.copilot/skills/my-skill/SKILL.md or https://..."
            className="w-full rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 font-mono text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)"
          />
        </div>
        <div>
          <label htmlFor="skill-name" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Display Name</label>
          <input
            id="skill-name"
            type="text"
            placeholder="e.g. Custom Reviewer"
            className="w-full rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)"
          />
        </div>
        <div>
          <label htmlFor="skill-trigger" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Trigger Keywords</label>
          <input
            id="skill-trigger"
            type="text"
            placeholder="e.g. review, check, lint"
            className="w-full rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)"
          />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="skill-desc" className="mb-1.5 block text-sm font-medium text-(--text-secondary)">Description</label>
          <textarea
            id="skill-desc"
            rows={2}
            placeholder="Brief description of what this skill does…"
            className="w-full resize-none rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-4 py-2.5 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent)"
          />
        </div>
      </div>
      <div className="mt-4 flex justify-end gap-2">
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl border border-(--glass-10) px-4 py-2 text-sm text-(--text-secondary) transition-colors hover:border-(--glass-20)"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onClose}
          className="rounded-xl bg-(--brand-accent) px-4 py-2 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)"
        >
          Install Skill
        </button>
      </div>
    </div>
  );
}

interface AddSkillButtonProps {
  onClick: () => void;
}

export const AddSkillButton = forwardRef<HTMLButtonElement, AddSkillButtonProps>(function AddSkillButton(
  { onClick },
  ref,
) {
  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-(--glass-10) bg-(--bg-surface) py-4 text-sm text-(--text-secondary) transition-colors hover:border-(--glass-20) hover:text-(--text-primary)"
    >
      <Plus className="h-4 w-4" />
      Install Skill
    </button>
  );
});
