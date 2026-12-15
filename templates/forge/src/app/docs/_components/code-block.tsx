"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, Check } from "lucide-react";
import { tokenise, resolveLanguage } from "@/lib/syntax";

const TOKEN_CLASS: Record<string, string> = {
  keyword: "text-[var(--code-keyword)]",
  string: "text-[var(--code-string)]",
  number: "text-[var(--code-number)]",
  comment: "text-[var(--code-comment)] italic",
  func: "text-[var(--code-fn)]",
  property: "text-[var(--text-primary)]",
  operator: "text-[var(--text-secondary)]",
  punctuation: "text-[var(--text-tertiary)]",
  plain: "text-[var(--text-secondary)]",
};

export function CodeBlock({ code, filename, language = "bash" }: { code: string; filename: string; language?: string }) {
  const [copied, setCopied] = useState(false);
  const [copyError, setCopyError] = useState(false);
  const copiedTimerRef = useRef<number | null>(null);
  const errorTimerRef = useRef<number | null>(null);
  const tokens = useMemo(() => tokenise(code, resolveLanguage(language)), [code, language]);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
      if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    };
  }, []);

  async function handleCopy() {
    if (copiedTimerRef.current) clearTimeout(copiedTimerRef.current);
    if (errorTimerRef.current) clearTimeout(errorTimerRef.current);
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setCopyError(false);
      copiedTimerRef.current = window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopyError(true);
      errorTimerRef.current = window.setTimeout(() => setCopyError(false), 2500);
    }
  }

  return (
    <div className="overflow-hidden rounded-lg border border-[var(--border-primary)] bg-[var(--bg-deep)]">
      <div className="flex items-center justify-between border-b border-[var(--border-primary)] px-4 py-2">
        <span className="font-mono text-xs text-[var(--text-tertiary)]">{filename}</span>
        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] uppercase tracking-wider text-[var(--text-tertiary)]">{language}</span>
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-[var(--text-tertiary)] transition-colors hover:bg-[var(--hover-bg)] hover:text-[var(--text-secondary)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand-accent)]"
            aria-label={copied ? "Copied" : "Copy code"}
          >
            {copied ? (
              <Check aria-hidden="true" className="h-3.5 w-3.5 text-[var(--status-success)]" />
            ) : (
              <Copy aria-hidden="true" className="h-3.5 w-3.5" />
            )}
          </button>
        </div>
      </div>
      <p className="sr-only" role="status" aria-live="polite">
        {copied ? "Code copied." : copyError ? "Copy failed. Select the code manually." : ""}
      </p>
      <pre className="overflow-x-auto p-3 sm:p-4">
        <code className="font-mono text-[11px] leading-relaxed sm:text-[13px]">
          {tokens.map((tok, i) => (
            <span key={i} className={TOKEN_CLASS[tok.kind] ?? TOKEN_CLASS.plain}>
              {tok.text}
            </span>
          ))}
        </code>
      </pre>
    </div>
  );
}
