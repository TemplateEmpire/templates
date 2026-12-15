"use client";

import { PROMPT_HISTORY } from "@/components/dashboard/prompt-builder-data";

interface PromptHistoryPanelProps {
  visible: boolean;
  panelId?: string;
}

export function PromptHistoryPanel({ visible, panelId }: PromptHistoryPanelProps) {
  if (!visible) return null;

  return (
    <div id={panelId} className="shrink-0 w-full md:w-[240px] overflow-hidden rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)]">
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between border-b border-(--glass-5) px-4 py-3">
          <h2 className="text-xs font-semibold text-(--text-secondary)">Prompt History</h2>
          <span className="text-xs text-(--text-tertiary)">{PROMPT_HISTORY.length} items</span>
        </div>
        <div className="flex-1 overflow-y-auto py-1">
          {PROMPT_HISTORY.map((h) => (
            <button
              key={h.id}
              type="button"
              className="flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-(--glass-5)"
            >
              <span className="truncate text-sm font-medium text-(--text-primary)">{h.name}</span>
              <div className="flex items-center gap-2 text-xs text-(--text-tertiary)">
                <span>{h.time}</span>
                <span>·</span>
                <span>{h.tokens} tokens</span>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
