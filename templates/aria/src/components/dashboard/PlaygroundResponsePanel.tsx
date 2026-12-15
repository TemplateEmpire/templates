"use client";

import { Clock, Zap, Copy, Check, Loader2, Terminal } from "lucide-react";

interface PlaygroundResponsePanelProps {
  panelId?: string;
  labelledBy?: string;
  loading: boolean;
  response: string | null;
  copied: string | null;
  onCopy: (text: string, key: string) => void;
}

export function PlaygroundResponsePanel({ panelId, labelledBy, loading, response, copied, onCopy }: PlaygroundResponsePanelProps) {
  let responseObj: unknown = null;
  let parseFailed = false;
  if (response) {
    try {
      responseObj = JSON.parse(response);
    } catch {
      parseFailed = true;
    }
  }

  return (
    <div id={panelId} role="tabpanel" aria-labelledby={labelledBy} aria-busy={loading} className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)]">
      <span className="sr-only" role="status" aria-live="polite">
        {loading ? "Sending request." : response ? "Response received." : ""}
      </span>
      <div className="flex items-center justify-between border-b border-(--glass-5) px-4 py-3">
        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-(--text-secondary)">Response</span>
          {response && (
            <>
              <span className="rounded-md bg-severity-success/10 px-1.5 py-0.5 text-xs font-bold text-severity-success">200 OK</span>
              <span className="flex items-center gap-1 text-xs text-(--text-tertiary)">
                <Clock className="h-3 w-3" /> 847ms
              </span>
              <span className="flex items-center gap-1 text-xs text-(--text-tertiary)">
                <Zap className="h-3 w-3" /> 175 tokens
              </span>
            </>
          )}
        </div>
        {response && (
          <button
            type="button"
            onClick={() => onCopy(response, "res")}
            className="flex min-h-6 min-w-6 items-center justify-center rounded-lg p-1.5 text-(--text-tertiary) hover:bg-(--glass-5)"
            aria-label="Copy response"
          >
            {copied === "res" ? <Check className="h-3.5 w-3.5 text-severity-success" /> : <Copy className="h-3.5 w-3.5" />}
          </button>
        )}
      </div>
      {loading ? (
        <div className="flex h-80 items-center justify-center" role="status" aria-live="polite">
          <div className="flex flex-col items-center gap-3">
            <Loader2 className="h-6 w-6 animate-spin text-(--brand-accent-text)" />
            <p className="text-sm text-(--text-tertiary)">Sending request...</p>
          </div>
        </div>
      ) : response ? (
        <pre className="h-80 overflow-auto p-4 font-mono text-xs leading-relaxed text-(--text-primary)">
          {parseFailed ? response : JSON.stringify(responseObj, null, 2)}
        </pre>
      ) : (
        <div className="flex h-80 items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <Terminal className="h-8 w-8 text-(--text-tertiary)/30" />
            <p className="text-sm text-(--text-tertiary)">Send a request to see the response.</p>
          </div>
        </div>
      )}
    </div>
  );
}
