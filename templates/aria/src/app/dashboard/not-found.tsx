"use client";

import Link from "next/link";
import {
  ArrowLeft, LayoutDashboard, MessageSquare, Sparkles,
  BarChart2, Users,
} from "lucide-react";

const SUGGESTED = [
  { icon: MessageSquare, label: "Chat", href: "/dashboard/", desc: "Back to AI chat" },
  { icon: Sparkles, label: "Prompt Builder", href: "/dashboard/prompt-builder/", desc: "Craft prompts" },
  { icon: BarChart2, label: "Usage", href: "/dashboard/usage/", desc: "View analytics" },
  { icon: Users, label: "Team", href: "/dashboard/team/", desc: "Manage members" },
];

export default function DashboardNotFound() {
  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="w-full max-w-md text-center">
        <div className="mb-6 font-display text-[7rem] font-bold leading-none tracking-tighter">
          <span className="bg-gradient-to-b from-(--text-primary) to-(--text-tertiary) bg-clip-text text-transparent">
            404
          </span>
        </div>

        <h1 className="mb-3 font-display text-xl font-bold text-(--text-primary)">
          Page not found
        </h1>

        <p className="mb-8 text-sm text-(--text-secondary)">
          This dashboard page doesn&apos;t exist. You may have followed a broken link or mistyped the URL.
        </p>

        <div className="mb-10 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => history.back()}
            className="flex items-center gap-2 rounded-xl border border-(--glass-10) px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-(--glass-20) hover:text-(--text-primary)"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
          <Link
            href="/dashboard/"
            className="flex items-center gap-2 rounded-xl bg-(--brand-accent) px-4 py-2.5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)"
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
        </div>

        <div>
          <p className="mb-3 text-xs font-semibold uppercase tracking-widest text-(--text-tertiary)">
            Quick links
          </p>
          <div className="grid grid-cols-2 gap-2">
            {SUGGESTED.map((s) => (
              <Link
                key={s.label}
                href={s.href}
                className="group flex items-start gap-3 rounded-xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-3 text-left transition-all hover:border-(--brand-accent)/30 hover:shadow-[0_0_16px_var(--brand-glow)]"
              >
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-(--brand-accent)/10">
                  <s.icon className="h-3.5 w-3.5 text-(--brand-accent-text)" />
                </div>
                <div>
                  <p className="text-sm font-medium text-(--text-primary)">{s.label}</p>
                  <p className="text-xs text-(--text-tertiary)">{s.desc}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
