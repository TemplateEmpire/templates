"use client";


import { Plus } from "lucide-react";
import { ENDPOINTS, METHODS_COLOR, SAVED_REQUESTS } from "@/components/dashboard/playground-data";

interface PlaygroundSidebarProps {
  activeEndpoint: number;
  onSelectEndpoint: (index: number) => void;
}

export function PlaygroundSidebar({ activeEndpoint, onSelectEndpoint }: PlaygroundSidebarProps) {
  return (
    <div className="space-y-4 xl:col-span-1">
      {/* Endpoints */}
      <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4">
        <h2 className="mb-3 text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">Endpoints</h2>
        <div className="space-y-1">
          {ENDPOINTS.map((ep, i) => (
            <button
              key={ep.path}
              type="button"
              onClick={() => onSelectEndpoint(i)}
              aria-pressed={activeEndpoint === i}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm transition-colors ${
                activeEndpoint === i
                  ? "bg-(--brand-accent)/10 text-(--brand-accent-text)"
                  : "text-(--text-secondary) hover:bg-(--glass-5)"
              }`}
            >
              <span className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${METHODS_COLOR[ep.method] ?? ""}`}>
                {ep.method}
              </span>
              <span className="truncate">{ep.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Saved Requests */}
      <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] p-4">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">Saved Requests</h2>
          <button type="button" className="inline-flex min-h-6 min-w-6 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 items-center justify-center rounded-lg p-1.5 text-(--text-tertiary) hover:bg-(--glass-5)" aria-label="Add saved request">
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
        <div className="space-y-1">
          {SAVED_REQUESTS.map((req) => (
            <button
              key={req.id}
              type="button"
              className="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left transition-colors hover:bg-(--glass-5)"
            >
              <span className={`rounded-md px-1.5 py-0.5 text-xs font-bold ${METHODS_COLOR[req.method] ?? ""}`}>
                {req.method}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-(--text-primary)">{req.name}</p>
                <p className="text-xs text-(--text-tertiary)">{req.time}</p>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
