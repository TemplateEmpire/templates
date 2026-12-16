"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { SITE } from "@/lib/site";

export function WorkspaceSettingsForm() {
  const [name, setName] = useState(SITE.name + " Workspace");
  const [url, setUrl] = useState("orbit-acmecorp");
  const [saved, setSaved] = useState(false);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-md">
      <div>
        <label htmlFor="ws-name" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
          Workspace name
        </label>
        <input
          id="ws-name"
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          className="w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-[var(--brand-accent)]/50 focus:border-[var(--brand-accent)] transition-all"
        />
      </div>
      <div>
        <label htmlFor="ws-url" className="block text-xs font-medium text-[var(--text-secondary)] mb-1.5">
          Workspace URL
        </label>
        <div className="flex items-center rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] overflow-hidden focus-within:ring-2 focus-within:ring-[var(--brand-accent)]/50 focus-within:border-[var(--brand-accent)]">
          <span className="px-3 py-2.5 text-xs text-[var(--text-tertiary)] border-r border-[var(--border-subtle)] bg-[var(--bg-overlay)] shrink-0">
            orbit.example/
          </span>
          <input
            id="ws-url"
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            className="flex-1 px-3 py-2.5 text-sm text-[var(--text-primary)] bg-transparent outline-none"
          />
        </div>
      </div>
      <div className="flex items-center gap-3 pt-1">
        <Button type="submit" size="sm">
          {saved ? "Saved!" : "Save changes"}
        </Button>
        {saved && (
          <span className="text-xs text-[var(--brand-teal)]">✓ Changes saved</span>
        )}
      </div>
    </form>
  );
}
