"use client";

import { useEffect, useState, useRef } from "react";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

type Language = "bash" | "js" | "json" | "http" | "plain";
type CopyStatus = "idle" | "success" | "error";

interface CopyCodeBlockProps {
  code: string;
  language?: Language;
  className?: string;
}

/**
 * <pre> wrapper with a copy-to-clipboard button and restrained token tinting.
 * Highlighting is deliberately lightweight: no runtime highlighter dependency,
 * no server-side pass. Developers swap in Shiki/Prism for full syntax colouring when
 * they wire up real docs content.
 */
export function CopyCodeBlock({ code, language = "plain", className }: CopyCodeBlockProps) {
  const [copyStatus, setCopyStatus] = useState<CopyStatus>("idle");
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const copied = copyStatus === "success";
  const copyFailed = copyStatus === "error";

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const onCopy = async () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    try {
      if (!navigator.clipboard) throw new Error("Clipboard API unavailable");
      await navigator.clipboard.writeText(code);
    } catch {
      setCopyStatus("error");
      timeoutRef.current = setTimeout(() => setCopyStatus("idle"), 2200);
      return;
    }
    setCopyStatus("success");
    timeoutRef.current = setTimeout(() => setCopyStatus("idle"), 1800);
  };

  return (
    <div className={cn("group relative", className)}>
      <button
        type="button"
        onClick={onCopy}
        aria-label={copyFailed ? "Copy failed" : copied ? "Code copied" : "Copy code to clipboard"}
        className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-lg border border-(--glass-10) bg-(--bg-surface)/80 text-(--text-tertiary) backdrop-blur-md transition-all hover:border-(--glass-20) hover:text-(--text-primary) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--brand-accent)"
      >
        {copied ? <Check className="h-3.5 w-3.5 text-(--brand-accent-text)" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {copied ? "Code copied to clipboard." : copyFailed ? "Copy failed. Select and copy the code manually." : ""}
      </span>
      <pre
        data-lang={language}
        className="overflow-x-auto rounded-xl bg-(--bg-elevated) p-4 pr-16 font-mono text-xs leading-relaxed text-(--text-secondary)"
      >
        {code}
      </pre>
    </div>
  );
}
