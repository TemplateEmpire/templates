"use client";

import { useState } from "react";
import { Copy, Check } from "lucide-react";
import { CODE_LANGS, CODE_SNIPPETS, type CodeLang } from "@/components/dashboard/playground-data";

interface PlaygroundCodePanelProps {
  onCopy: (text: string, key: string) => void;
  copied: string | null;
}

export function PlaygroundCodePanel({ onCopy, copied }: PlaygroundCodePanelProps) {
  const [codeLang, setCodeLang] = useState<CodeLang>("curl");

  return (
    <div className="rounded-2xl border border-(--glass-5) bg-(--bg-surface) shadow-[var(--card-shadow)]">
      <div className="flex items-center justify-between border-b border-(--glass-5) px-4 py-3">
        <div className="flex gap-1">
          {CODE_LANGS.map((lang) => (
            <button
              key={lang}
              type="button"
              onClick={() => setCodeLang(lang)}
              aria-pressed={codeLang === lang}
              className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${
                codeLang === lang
                  ? "bg-(--brand-accent)/10 text-(--brand-accent-text)"
                  : "text-(--text-tertiary) hover:text-(--text-secondary)"
              }`}
            >
              {lang === "node" ? "Node.js" : lang}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => onCopy(CODE_SNIPPETS[codeLang], "code")}
          className="flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs text-(--text-tertiary) hover:bg-(--glass-5)"
        >
          {copied === "code" ? <Check className="h-3.5 w-3.5 text-severity-success" /> : <Copy className="h-3.5 w-3.5" />}
          Copy
        </button>
      </div>
      <pre className="h-80 overflow-auto p-4 font-mono text-xs leading-relaxed text-(--text-primary)">
        {CODE_SNIPPETS[codeLang]}
      </pre>
    </div>
  );
}
