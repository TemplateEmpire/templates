"use client";

import { Sparkles, Loader2, Bookmark, Copy, Check, Hash, Zap } from "lucide-react";
import { estimateTokens } from "@/components/dashboard/prompt-builder-data";

interface PromptOutputPanelProps {
  streamedText: string;
  isStreaming: boolean;
  totalInputTokens: number;
  onCopy: () => void;
  onSave: () => void;
  copied: boolean;
  copyStatus: string;
}

export function PromptOutputPanel({ streamedText, isStreaming, totalInputTokens, onCopy, onSave, copied, copyStatus }: PromptOutputPanelProps) {
  return (
    <div className="flex flex-1 flex-col rounded-2xl border border-(--brand-accent)/20 bg-(--bg-surface) p-4">
      <span className="sr-only" role="status" aria-live="polite">
        {copyStatus}
      </span>
      <div className="mb-2 flex items-center justify-between">
        <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-(--brand-accent-text)">
          <Sparkles className="h-3.5 w-3.5" /> Output
          {isStreaming && <Loader2 className="h-3 w-3 animate-spin" />}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onSave}
            className="flex min-h-6 min-w-6 items-center gap-1 rounded-md px-1 text-xs text-(--text-tertiary) hover:text-(--text-secondary)"
          >
            <Bookmark className="h-3 w-3" /> Save
          </button>
          <button
            type="button"
            onClick={onCopy}
            className="flex min-h-6 min-w-6 items-center gap-1 rounded-md px-1 text-xs text-(--text-tertiary) hover:text-(--text-secondary)"
          >
            {copied ? <Check className="h-3 w-3 text-severity-success" /> : <Copy className="h-3 w-3" />}
            {copied ? "Copied!" : "Copy"}
          </button>
        </div>
      </div>
      <div
        className="flex-1 overflow-y-auto whitespace-pre-wrap text-sm leading-relaxed text-(--text-secondary)"
        role="status"
        aria-live="polite"
        aria-busy={isStreaming}
      >
        {streamedText}
        {isStreaming && (
          <span className="ml-0.5 inline-block h-4 w-0.5 animate-pulse bg-(--brand-accent)" />
        )}
      </div>
      <div className="mt-3 flex items-center gap-4 border-t border-(--glass-5) pt-3 text-xs text-(--text-tertiary)">
        <span className="flex items-center gap-1"><Hash className="h-3 w-3" />{estimateTokens(streamedText)} tokens</span>
        <span className="flex items-center gap-1"><Zap className="h-3 w-3" />{isStreaming ? "..." : "1.4s"} latency</span>
        <span>~${(estimateTokens(streamedText) * 0.000005).toFixed(4)} cost</span>
        <div className="ml-auto flex items-center gap-3">
          <span className="text-(--text-tertiary)">Total: ~{totalInputTokens + estimateTokens(streamedText)} tokens</span>
        </div>
      </div>
    </div>
  );
}
