"use client";

import { Bot, User, Copy, Check, RotateCcw, Pencil, FileText } from "lucide-react";
import type { Message } from "./chat-types";

interface ChatMessageProps {
  msg: Message;
  copiedId: string | null;
  onCopy: (id: string, content: string) => void;
  onRetry: (messageId: string) => void;
  onEdit?: (messageId: string) => void;
  onContextClick?: () => void;
}

export function ChatMessage({ msg, copiedId, onCopy, onRetry, onEdit, onContextClick }: ChatMessageProps) {
  return (
    <div className={`flex gap-3 ${msg.role === "user" ? "justify-end" : ""}`}>
      {msg.role === "assistant" && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--brand-accent)/15">
          <Bot className="h-4 w-4 text-(--brand-accent-text)" />
        </div>
      )}
      <div
        className={`group relative max-w-[80%] rounded-2xl px-4 py-3 ${
          msg.role === "user"
            ? "bg-(--brand-accent) text-brand-accent-foreground"
            : "border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] shadow-sm"
        }`}
      >
        {msg.role === "assistant" && msg.model && (
          <p className="mb-1 text-xs font-semibold tracking-wide text-(--brand-accent-text)">{msg.model}</p>
        )}
        {msg.attachments && msg.attachments.length > 0 && (
          <div className="mb-2 flex flex-wrap gap-2">
            {msg.attachments.map((att) =>
              att.type === "image" && att.preview ? (
                <div key={att.id} className="overflow-hidden rounded-lg border border-(--glass-10)">
                  {/* eslint-disable-next-line @next/next/no-img-element -- blob URL from FileReader.readAsDataURL(); next/image does not support blob: URLs */}
                  <img src={att.preview} alt={att.name} className="h-24 w-auto max-w-[200px] object-cover" />
                </div>
              ) : (
                <div key={att.id} className="flex items-center gap-2 rounded-lg border border-(--glass-10) bg-(--glass-5) px-2.5 py-1.5">
                  <FileText className="h-3.5 w-3.5 text-(--text-tertiary)" />
                  <span className="text-xs text-(--text-secondary)">{att.name}</span>
                  <span className="text-xs text-(--text-tertiary)">{att.size}</span>
                </div>
              ),
            )}
          </div>
        )}
        <div
          className={`whitespace-pre-wrap text-sm leading-relaxed ${
            msg.role === "user" ? "text-brand-accent-foreground" : "text-(--text-primary)"
          }`}
        >
          {msg.content}
          {msg.isStreaming && (
            <span className="animate-cursor-blink ml-0.5 text-(--brand-accent-text)">&#9612;</span>
          )}
        </div>

        {/* Dynamic Context Citations (Asymmetric Bento UX) */}
        {msg.role === "assistant" && msg.contexts && msg.contexts.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5 border-t border-(--glass-5) pt-3">
            {msg.contexts.map((ctx, idx) => (
              <button
                key={ctx.id}
                type="button"
                onClick={onContextClick}
                className="flex min-h-6 items-center gap-1.5 rounded-md border border-(--glass-10) bg-(--glass-5) px-2 py-1 text-[11px] font-medium text-(--text-secondary) transition-colors hover:border-(--glass-20) hover:bg-(--glass-10) hover:text-(--text-primary)"
              >
                <div className="flex h-3.5 w-3.5 items-center justify-center rounded-[4px] bg-(--brand-accent)/20 text-[9px] font-bold text-(--brand-accent-text)">
                  {idx + 1}
                </div>
                {ctx.source}
              </button>
            ))}
          </div>
        )}

        <div className={`mt-2 flex items-center gap-2 ${msg.role === "user" ? "justify-end" : "justify-between"}`}>
          <span className={`text-xs ${msg.role === "user" ? "text-brand-accent-foreground" : "text-(--text-tertiary)"}`}>
            {msg.timestamp}
          </span>
          {msg.role === "assistant" && !msg.isStreaming && (
            <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(pointer:coarse)]:opacity-100">
              <button
                type="button"
                onClick={() => onCopy(msg.id, msg.content)}
                className="flex min-h-6 min-w-6 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 items-center justify-center rounded-lg p-2 text-(--text-tertiary) hover:bg-(--glass-5) hover:text-(--text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
                aria-label={copiedId === msg.id ? "Message copied" : "Copy message"}
              >
                {copiedId === msg.id ? <Check className="h-3 w-3 text-severity-success" /> : <Copy className="h-3 w-3" />}
                <span className="sr-only" role="status" aria-live="polite">
                  {copiedId === msg.id ? "Message copied." : ""}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onRetry(msg.id)}
                className="flex min-h-6 min-w-6 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 items-center justify-center rounded-lg p-2 text-(--text-tertiary) hover:bg-(--glass-5) hover:text-(--text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
                aria-label="Regenerate"
              >
                <RotateCcw className="h-3 w-3" />
              </button>
            </div>
          )}
          {msg.role === "user" && onEdit && (
            <div className="flex gap-1 opacity-0 transition-opacity group-hover:opacity-100 group-focus-within:opacity-100 [@media(pointer:coarse)]:opacity-100">
              <button
                type="button"
                onClick={() => onEdit(msg.id)}
                className="flex min-h-6 min-w-6 [@media(pointer:coarse)]:min-h-11 [@media(pointer:coarse)]:min-w-11 items-center justify-center rounded-lg p-2 text-brand-accent-foreground/80 hover:bg-(--glass-10) hover:text-brand-accent-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
                aria-label="Edit message"
              >
                <Pencil className="h-3 w-3" />
              </button>
            </div>
          )}
        </div>
      </div>
      {msg.role === "user" && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--bg-elevated)">
          <User className="h-4 w-4 text-(--text-secondary)" />
        </div>
      )}
    </div>
  );
}

export function TypingIndicator() {
  return (
    <div className="flex gap-3">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--brand-accent)/15">
        <Bot className="h-4 w-4 text-(--brand-accent-text)" />
      </div>
      <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)] px-4 py-3">
        <div className="flex items-center gap-1.5">
          <span className="h-2 w-2 animate-thinking-pulse rounded-full bg-(--brand-accent)" style={{ animationDelay: "0ms" }} />
          <span className="h-2 w-2 animate-thinking-pulse rounded-full bg-(--brand-accent)" style={{ animationDelay: "400ms" }} />
          <span className="h-2 w-2 animate-thinking-pulse rounded-full bg-(--brand-accent)" style={{ animationDelay: "800ms" }} />
        </div>
      </div>
    </div>
  );
}
