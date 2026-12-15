"use client";

import { motion, AnimatePresence } from "motion/react";
import { ChatMessage, TypingIndicator } from "@/components/dashboard/ChatMessage";
import { SUGGESTIONS, type Message, type MessageContext } from "@/components/dashboard/chat-types";
import type { RefObject } from "react";
import { useMotionPreference } from "@/hooks/use-motion-preference";

interface DashboardEmptyStateProps {
  onNew: () => void;
}

export function DashboardEmptyState({ onNew }: DashboardEmptyStateProps) {
  return (
    <div className="flex h-full flex-col items-center justify-center -m-6 -mb-6 p-8 text-center">
      <h1 className="mb-2 font-display text-2xl font-semibold text-(--text-primary)">No conversations yet</h1>
      <p className="mb-6 max-w-sm text-sm text-(--text-tertiary)">Start a new chat to see the assistant in action. Responses are AI-generated. Your history will appear in the left panel.</p>
      <button
        type="button"
        onClick={onNew}
        className="flex items-center gap-2 rounded-xl bg-(--brand-accent) px-4 py-2.5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)"
      >
        New conversation
      </button>
    </div>
  );
}

interface DashboardChatMessagesProps {
  messages: Message[];
  isTyping: boolean;
  copiedId: string | null;
  copyAnnouncement: string;
  onCopy: (id: string, content: string) => void;
  onRetry: (messageId: string) => void;
  onEdit: (messageId: string) => void;
  onOpenContexts: (contexts: MessageContext[]) => void;
  messagesEndRef: RefObject<HTMLDivElement | null>;
}

export function DashboardChatMessages({
  messages,
  isTyping,
  copiedId,
  copyAnnouncement,
  onCopy,
  onRetry,
  onEdit,
  onOpenContexts,
  messagesEndRef,
}: DashboardChatMessagesProps) {
  const { motionEnabled } = useMotionPreference();
  const prefersReduced = !motionEnabled;

  return (
    <div className="flex-1 overflow-y-auto py-6">
      <span className="sr-only" role="status" aria-live="polite">
        {copyAnnouncement}
      </span>
      <div
        role="log"
        aria-live="polite"
        aria-relevant="additions"
        aria-atomic="false"
        aria-busy={isTyping || messages.some((m) => m.isStreaming)}
        aria-label="Chat conversation"
        className="mx-auto max-w-3xl space-y-6 px-4"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={prefersReduced ? false : { opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={prefersReduced ? { duration: 0 } : { duration: 0.2, ease: [0, 0, 0.2, 1] }}
            >
              <ChatMessage
                msg={msg}
                copiedId={copiedId}
                onCopy={onCopy}
                onRetry={onRetry}
                onEdit={onEdit}
                onContextClick={msg.contexts?.length ? () => onOpenContexts(msg.contexts ?? []) : undefined}
              />
            </motion.div>
          ))}
        </AnimatePresence>
        {isTyping && <TypingIndicator />}
        <div ref={messagesEndRef} />
      </div>
    </div>
  );
}

interface DashboardSuggestionsProps {
  visible: boolean;
  onSelect: (suggestion: string) => void;
}

export function DashboardSuggestions({ visible, onSelect }: DashboardSuggestionsProps) {
  const { motionEnabled } = useMotionPreference();
  const prefersReduced = !motionEnabled;

  if (!visible) return null;

  return (
    <div className="mx-auto mb-4 flex max-w-3xl flex-wrap gap-2 px-4">
      {SUGGESTIONS.map((suggestion, i) => (
        <motion.button
          key={suggestion}
          type="button"
          initial={prefersReduced ? false : { opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={prefersReduced ? { duration: 0 } : { duration: 0.3, delay: i * 0.03, ease: [0, 0, 0.2, 1] }}
          onClick={() => onSelect(suggestion)}
          className="rounded-xl border border-(--glass-10) bg-(--bg-surface) px-3 py-1.5 text-sm text-(--text-secondary) transition-colors hover:border-(--glass-20) hover:text-(--text-primary)"
        >
          {suggestion}
        </motion.button>
      ))}
    </div>
  );
}
