"use client";

import type { RefObject } from "react";
import { Sparkles, ChevronDown, Plus, PanelLeftOpen, PanelRightOpen } from "lucide-react";
import { MODELS, type Conversation } from "@/components/dashboard/chat-types";

interface ChatHeaderProps {
  activeConv: Conversation;
  messageCount: number;
  historyOpen: boolean;
  historyButtonRef?: RefObject<HTMLButtonElement | null>;
  historyPanelId?: string;
  onOpenHistory: () => void;
  selectedModel: string;
  onSelectModel: (m: string) => void;
  modelOpen: boolean;
  onToggleModel: () => void;
  modelRef: RefObject<HTMLDivElement | null>;
  onNewChat: () => void;
  contextOpen: boolean;
  contextButtonRef?: RefObject<HTMLButtonElement | null>;
  contextPanelId?: string;
  onToggleContext: () => void;
}

export function ChatHeader({
  activeConv, messageCount, historyOpen, historyButtonRef, historyPanelId = "chat-history-panel", onOpenHistory,
  selectedModel, onSelectModel,
  onNewChat, contextOpen, contextButtonRef, contextPanelId = "chat-context-rail", onToggleContext,
}: ChatHeaderProps) {
  return (
    <div className="flex flex-col gap-2 border-b border-(--glass-5) px-4 pb-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-3">
        {!historyOpen && (
          <button
            ref={historyButtonRef}
            type="button"
            onClick={onOpenHistory}
            aria-controls={historyPanelId}
            aria-expanded={historyOpen}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-(--text-tertiary) transition-colors hover:bg-(--glass-5) hover:text-(--text-primary)"
            aria-label="Open history panel"
          >
            <PanelLeftOpen className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
        <div>
          <h1 className="max-w-[200px] truncate font-display text-base font-bold text-(--text-primary) sm:max-w-none sm:text-xl">{activeConv.title}</h1>
          {/* AI-disclosure label required by EU AI Act. Stays in
              SSR DOM so the disclosure is visible before any JS hydrates. */}
          <p className="text-sm text-(--text-tertiary)">
            <span className="font-medium text-(--brand-accent-text)">Responses are AI-generated</span> · {messageCount} messages · {activeConv.updatedAt}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="relative">
          <label htmlFor="chat-model-select" className="sr-only">Select AI model</label>
          <Sparkles className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-(--brand-accent-text)" aria-hidden="true" />
          <select
            id="chat-model-select"
            value={selectedModel}
            onChange={(event) => onSelectModel(event.target.value)}
            className="min-h-11 appearance-none rounded-xl border border-(--glass-10) bg-(--bg-elevated) py-1.5 pl-9 pr-8 text-sm text-(--text-secondary) transition-colors hover:border-(--glass-20) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
          >
            {MODELS.map((model) => (
              <option key={model} value={model}>
                {model}
              </option>
            ))}
          </select>
          <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3 w-3 -translate-y-1/2 text-(--text-tertiary)" aria-hidden="true" />
        </div>
        <button
          type="button"
          onClick={onNewChat}
          aria-label="New chat"
          className="flex min-h-11 items-center gap-1.5 rounded-xl border border-(--glass-10) px-3 text-sm text-(--text-secondary) transition-colors hover:border-(--glass-20) hover:text-(--text-primary)"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="hidden sm:inline">New Chat</span>
        </button>
        <div className="h-4 w-px bg-(--glass-10)" />
        <button
          ref={contextButtonRef}
          type="button"
          onClick={onToggleContext}
          aria-controls={contextPanelId}
          aria-expanded={contextOpen}
          aria-label="Toggle context rail"
          aria-pressed={contextOpen}
          className={`flex min-h-11 min-w-11 items-center justify-center rounded-xl border transition-colors ${
            contextOpen ? "border-(--brand-accent)/50 bg-(--brand-accent)/10 text-(--brand-accent-text)" : "border-(--glass-10) text-(--text-tertiary) hover:border-(--glass-20) hover:text-(--text-primary)"
          }`}
        >
          <PanelRightOpen className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
