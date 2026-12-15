"use client";

import type { RefObject } from "react";
import { motion } from "motion/react";
import { X, Layers, Database, Globe, Link, CheckCircle2 } from "lucide-react";
import type { MessageContext } from "./chat-types";
import { useMotionPreference } from "@/hooks/use-motion-preference";

interface ChatContextRailProps {
  isOpen: boolean;
  panelRef?: RefObject<HTMLElement | null>;
  mobileDialog?: boolean;
  titleId?: string;
  onClose: () => void;
  contexts: MessageContext[];
}

export function ChatContextRail({
  isOpen,
  panelRef,
  mobileDialog = false,
  titleId = "chat-context-rail-title",
  onClose,
  contexts,
}: ChatContextRailProps) {
  const { motionEnabled } = useMotionPreference();
  const prefersReduced = !motionEnabled;
  if (!isOpen) return null;

  // Keep the rail width stable; animate transform/opacity only.
  const initialState = prefersReduced ? { x: 0, opacity: 1 } : { x: 32, opacity: 0 };
  const exitState = prefersReduced ? { x: 0, opacity: 1 } : { x: 32, opacity: 0 };
  const transition = prefersReduced
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 300, damping: 30 };

  return (
    <motion.aside
      ref={panelRef}
      id="chat-context-rail"
      role={mobileDialog ? "dialog" : undefined}
      aria-modal={mobileDialog ? true : undefined}
      aria-labelledby={titleId}
      tabIndex={mobileDialog ? -1 : undefined}
      initial={initialState}
      animate={{ x: 0, opacity: 1 }}
      exit={exitState}
      transition={transition}
      className="flex h-full w-80 shrink-0 flex-col overflow-hidden border-l border-(--glass-5) bg-(--bg-elevated) lg:static absolute right-0 z-20 shadow-[-20px_0_40px_color-mix(in_srgb,var(--bg-deep)_50%,transparent)] lg:shadow-none"
    >
      <div className="flex h-16 w-80 shrink-0 items-center justify-between border-b border-(--glass-5) px-4">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-(--text-secondary)" />
          <h2 id={titleId} className="font-display font-semibold text-(--text-primary)">Context Rail</h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close context panel"
          className="flex min-h-11 min-w-11 items-center justify-center rounded-lg text-(--text-tertiary) transition-colors hover:bg-(--glass-5) hover:text-(--text-primary)"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="w-80 flex-1 overflow-y-auto p-4">
        {contexts.length === 0 ? (
          <div className="flex h-40 flex-col items-center justify-center gap-3 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-(--glass-5)">
              <Database className="h-5 w-5 text-(--text-tertiary)" />
            </div>
            <div>
              <p className="text-sm font-medium text-(--text-secondary)">No active context</p>
              <p className="text-xs text-(--text-tertiary)">Sources will appear here</p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-(--text-tertiary)">Sources Used</span>
              <span className="rounded-full bg-(--brand-accent)/10 px-2 py-0.5 text-[10px] font-bold text-(--brand-accent-text)">
                {contexts.length}
              </span>
            </div>

            {contexts.map((ctx, idx) => (
              <motion.div
                key={ctx.id}
                initial={prefersReduced ? false : { opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={prefersReduced ? { duration: 0 } : { delay: idx * 0.1, type: "spring", stiffness: 300, damping: 25 }}
                className="group relative flex flex-col gap-3 rounded-xl border border-(--glass-10) bg-(--bg-surface) p-4 transition-colors hover:border-(--glass-20)"
              >
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-medium leading-tight text-(--text-primary)">{ctx.title}</h3>
                  {ctx.matchScore && (
                    <div className="flex shrink-0 items-center gap-1 rounded-sm bg-severity-success/10 px-1.5 py-0.5 text-[10px] font-bold text-severity-success">
                      <CheckCircle2 className="h-3 w-3" />
                      {ctx.matchScore}%
                    </div>
                  )}
                </div>

                <p className="line-clamp-3 text-xs leading-relaxed text-(--text-tertiary)">
                  {ctx.preview}
                </p>

                <div className="flex items-center justify-between border-t border-(--glass-5) pt-3">
                  <div className="flex items-center gap-1.5 rounded-md bg-(--glass-5) px-2 py-1 text-[10px] font-medium text-(--text-secondary)">
                    {ctx.source.toLowerCase().includes("web") || ctx.source.toLowerCase().includes("link") ? (
                      <Globe className="h-3 w-3 text-severity-info" />
                    ) : (
                      <Database className="h-3 w-3 text-severity-error" />
                    )}
                    {ctx.source}
                  </div>
                  {/* View action: hover-reveal for mouse users, focus-visible */}
                  {/* reveal for keyboard, always visible on coarse pointers.    */}
                  <button
                    type="button"
                    aria-label={`View source: ${ctx.title}`}
                    className="flex min-h-11 min-w-11 items-center gap-1 rounded-md text-xs font-medium text-(--brand-accent-text) opacity-0 transition-opacity group-hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent) [@media(pointer:coarse)]:opacity-100 hover:text-(--brand-accent-text)"
                  >
                    <Link className="h-3 w-3" aria-hidden="true" />
                    View
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </motion.aside>
  );
}
