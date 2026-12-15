"use client";

import { useState, type RefObject } from "react";
import { Search, Plus, PanelLeftClose, Hash, Trash2 } from "lucide-react";
import type { Conversation } from "./chat-types";

interface ChatHistoryPanelProps {
  conversations: Conversation[];
  activeConvId: string;
  panelRef?: RefObject<HTMLElement | null>;
  mobileDialog?: boolean;
  titleId?: string;
  onSwitch: (conv: Conversation) => void;
  onNew: () => void;
  onClose: () => void;
  onDelete: (id: string) => void;
}

export function ChatHistoryPanel({
  conversations,
  activeConvId,
  panelRef,
  mobileDialog = false,
  titleId = "chat-history-panel-title",
  onSwitch,
  onNew,
  onClose,
  onDelete,
}: ChatHistoryPanelProps) {
  const [search, setSearch] = useState("");

  const filtered = conversations.filter((c) =>
    c.title.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <aside
      ref={panelRef}
      id="chat-history-panel"
      role={mobileDialog ? "dialog" : undefined}
      aria-modal={mobileDialog ? true : undefined}
      aria-labelledby={titleId}
      tabIndex={mobileDialog ? -1 : undefined}
      className="absolute inset-y-0 left-0 z-20 flex w-[280px] shrink-0 flex-col overflow-hidden border-r border-(--glass-5) bg-(--bg-deep) lg:relative lg:w-[300px] lg:z-auto lg:bg-transparent"
    >
      {/* Header */}
      <div className="flex items-center justify-between px-4 pb-3 pt-1">
        <h2 id={titleId} className="text-sm font-semibold text-(--text-primary)">History</h2>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={onNew}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-(--text-tertiary) transition-colors hover:bg-(--glass-5) hover:text-(--text-primary)"
            aria-label="New conversation"
          >
            <Plus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-(--text-tertiary) transition-colors hover:bg-(--glass-5) hover:text-(--text-primary)"
            aria-label="Close history panel"
          >
            <PanelLeftClose className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="px-3 pb-3">
        <div className="flex min-h-11 items-center gap-2 rounded-xl border border-(--glass-10) bg-(--bg-elevated) px-3 py-1.5 transition-colors focus-within:border-(--brand-accent) focus-within:ring-1 focus-within:ring-(--brand-accent)">
          <Search className="h-3.5 w-3.5 text-(--text-tertiary)" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search conversations…"
            aria-label="Search conversations"
            className="min-w-0 flex-1 bg-transparent text-xs text-(--text-primary) placeholder:text-(--text-tertiary) focus:outline-none focus-visible:outline-none"
          />
        </div>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-2">
        <div className="space-y-0.5">
          {filtered.map((conv) => (
            <div
              key={conv.id}
              className={`group relative rounded-xl transition-colors ${
                conv.id === activeConvId ? "bg-(--brand-accent)/10" : "hover:bg-(--glass-5)"
              }`}
            >
              <button
                type="button"
                onClick={() => onSwitch(conv)}
                aria-current={conv.id === activeConvId ? "true" : undefined}
                className="flex w-full cursor-pointer flex-col gap-0.5 rounded-xl px-3 py-2.5 pr-10 text-left"
              >
                <span className={`truncate text-sm font-medium ${
                  conv.id === activeConvId ? "text-(--brand-accent-text)" : "text-(--text-primary)"
                }`}>
                  {conv.title}
                </span>
                <p className="truncate text-xs text-(--text-tertiary)">{conv.preview || "No messages yet"}</p>
                <div className="flex items-center gap-2 text-xs text-(--text-tertiary)">
                  <span className="flex items-center gap-1">
                    <Hash className="h-2.5 w-2.5" />{conv.messageCount}
                  </span>
                  <span>·</span>
                  <span>{conv.model}</span>
                  <span>·</span>
                  <span>{conv.updatedAt}</span>
                </div>
              </button>
              {/* Delete button: hover-reveal for mouse users; always visible for */}
              {/* the active conversation, on focus-visible, and on touch devices */}
              {/* (coarse pointer) so keyboard/touch users can always discover it. */}
              <button
                type="button"
                onClick={() => onDelete(conv.id)}
                className={`absolute right-1 top-1/2 -translate-y-1/2 flex min-h-11 min-w-11 shrink-0 items-center justify-center rounded-lg transition-opacity hover:bg-(--glass-10) focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent) [@media(pointer:coarse)]:opacity-100 ${
                  conv.id === activeConvId ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                }`}
                aria-label={`Delete ${conv.title}`}
              >
                <Trash2 className="h-3 w-3 text-(--text-tertiary)" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </aside>
  );
}
