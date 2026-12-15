"use client";

import { forwardRef } from "react";
import type { SlashCommand } from "./chat-types";
import { CATEGORY_LABELS } from "./chat-types";

interface ChatSlashMenuProps {
  groupedSlash: Record<string, SlashCommand[]>;
  filteredSlash: SlashCommand[];
  slashIndex: number;
  onSelect: (cmd: SlashCommand) => void;
}

export const ChatSlashMenu = forwardRef<HTMLDivElement, ChatSlashMenuProps>(
  function ChatSlashMenu({ groupedSlash, filteredSlash, slashIndex, onSelect }, ref) {
    const optionId = (cmd: SlashCommand) => `chat-slash-option-${cmd.command.slice(1)}`;

    return (
      <div
        ref={ref}
        id="chat-slash-menu"
        role="listbox"
        aria-label="Slash commands"
        className="absolute bottom-full left-0 z-40 mb-2 w-80 overflow-hidden rounded-xl border border-(--glass-10) bg-(--bg-surface) shadow-2xl"
      >
        <div className="border-b border-(--glass-5) px-3 py-2">
          <p className="text-xs font-medium text-(--text-tertiary)">Commands</p>
        </div>
        <div className="max-h-72 overflow-y-auto py-1">
          {Object.entries(groupedSlash).map(([cat, cmds]) => (
            <div key={cat}>
              <p className="px-3 pb-1 pt-2 text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">
                {CATEGORY_LABELS[cat as SlashCommand["category"]]}
              </p>
              {cmds.map((cmd) => {
                const idx = filteredSlash.indexOf(cmd);
                const Icon = cmd.icon;
                return (
                  <div
                    key={cmd.command}
                    id={optionId(cmd)}
                    role="option"
                    aria-selected={idx === slashIndex}
                    tabIndex={-1}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      onSelect(cmd);
                    }}
                    className={`flex w-full items-center gap-3 px-3 py-2 text-left transition-colors ${
                      idx === slashIndex ? "bg-(--brand-accent)/10 text-(--brand-accent-text)" : "text-(--text-secondary) hover:bg-(--glass-5)"
                    }`}
                  >
                    <div className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${idx === slashIndex ? "bg-(--brand-accent)/20" : "bg-(--glass-5)"}`}>
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium">{cmd.command}</p>
                      <p className="truncate text-xs text-(--text-tertiary)">{cmd.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
        <div className="border-t border-(--glass-5) px-3 py-1.5">
          <p className="text-xs text-(--text-tertiary)">
            <kbd className="rounded bg-(--glass-10) px-1 py-0.5 text-xs">&uarr;&darr;</kbd> navigate &middot;{" "}
            <kbd className="rounded bg-(--glass-10) px-1 py-0.5 text-xs">&crarr;</kbd> select &middot;{" "}
            <kbd className="rounded bg-(--glass-10) px-1 py-0.5 text-xs">esc</kbd> dismiss
          </p>
        </div>
      </div>
    );
  }
);
