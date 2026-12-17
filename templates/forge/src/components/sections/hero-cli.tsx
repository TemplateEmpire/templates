/* DEMO_CONTENT */
"use client";

import { useState, useRef, useEffect } from "react";
import { Check, Copy, ChevronRight } from "lucide-react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { MotionDiv } from "@/lib/motion";
import { SITE_CONFIG } from "@/lib/site-config";

export function HeroCli() {
  const [copyState, setCopyState] = useState<"idle" | "copied" | "error">("idle");
  const prefersReduced = useReducedMotion();
  const slug = SITE_CONFIG.name.toLowerCase();
  const installCmd = `npm install @${slug}/core`;
  const terminalLabel = `bash: ${slug}-cli`;
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    };
  }, []);

  const handleCopy = async () => {
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current);
    try {
      await navigator.clipboard.writeText(installCmd);
      setCopyState("copied");
      copyTimerRef.current = setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("error");
      copyTimerRef.current = setTimeout(() => setCopyState("idle"), 2500);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-3xl overflow-hidden rounded-xl border border-[var(--border-primary)] bg-[var(--bg-deep)]/60 backdrop-blur-xl shadow-xl text-left font-mono text-sm leading-relaxed text-[var(--text-primary)] sm:text-base ring-1 ring-[var(--border-primary)]/50">
      {/* Light sweep effect for depth */}
      <div className="absolute inset-0 bg-gradient-to-tr from-[var(--text-primary)]/5 via-transparent to-transparent opacity-50" />

      {/* Mac OS Header */}
      <div className="relative flex items-center gap-2 border-b border-[var(--border-primary)] bg-[var(--bg-surface)]/60 px-4 py-3 backdrop-blur-md">
        <div className="h-3 w-3 shadow-sm rounded-full bg-[var(--status-error)]/60" />
        <div className="h-3 w-3 shadow-sm rounded-full bg-[var(--status-warning)]/60" />
        <div className="h-3 w-3 shadow-sm rounded-full bg-[var(--status-success)]/60" />
        <div className="ml-2 text-xs font-semibold text-[var(--text-tertiary)] tracking-wider">{terminalLabel}</div>
      </div>

      {/* Terminal Body */}
      <div className="relative flex flex-col gap-4 p-6 sm:p-8">
        {/* Animated Input Command */}
        <div className="flex items-center justify-between gap-4 rounded-lg bg-[var(--text-primary)]/5 px-4 py-3 border border-[var(--border-primary)] shadow-inner">
          <div className="flex items-center gap-3 overflow-hidden whitespace-nowrap">
            <span className="text-[var(--brand-accent)] font-bold text-base">$</span>
            <div className="flex items-center">
              {/* Command text carries NO clip/opacity initial, so it is readable
                  from first paint and survives slow/failed JS. The wipe-reveal is
                  a masking overlay whose initial (no-JS) state is fully retracted,
                  so degradation leaves the command fully visible. */}
              <div className="relative whitespace-nowrap text-[var(--text-primary)] font-semibold">
                <span>{installCmd}</span>
                {!prefersReduced ? (
                  <MotionDiv
                    aria-hidden="true"
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: [1, 1, 0] }}
                    transition={{ duration: 1.5, ease: "linear", delay: 0.8, times: [0, 0.01, 1] }}
                    style={{ transformOrigin: "right" }}
                    className="pointer-events-none absolute inset-0 bg-[var(--text-primary)]/5"
                  />
                ) : null}
              </div>
              <MotionDiv
                initial={{ opacity: prefersReduced ? 1 : 0 }}
                animate={prefersReduced ? { opacity: 1 } : { opacity: [0, 1, 0] }}
                transition={prefersReduced ? { duration: 0 } : { repeat: Infinity, duration: 1, ease: "linear" }}
                className="ml-1 h-5 w-2.5 bg-[var(--text-primary)]/70"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={handleCopy}
            className="flex min-h-11 shrink-0 items-center gap-2 rounded border border-[var(--border-primary)] bg-[var(--text-primary)]/5 px-3 text-xs font-medium text-[var(--text-secondary)] transition-all hover:bg-[var(--text-primary)]/10 hover:text-[var(--text-primary)]"
            aria-label={copyState === "error" ? "Copy failed" : copyState === "copied" ? "Copied" : "Copy to clipboard"}
          >
            {copyState === "copied" ? <Check className="h-3.5 w-3.5 text-[var(--status-success)]" /> : <Copy className="h-3.5 w-3.5" />}
            <span className="hidden sm:inline-block">{copyState === "error" ? "Failed" : copyState === "copied" ? "Copied" : "Copy"}</span>
          </button>
        </div>

        {/* Output Log */}
        <MotionDiv
          initial={prefersReduced ? false : { opacity: 0 }}
          animate={prefersReduced ? undefined : { opacity: 1 }}
          transition={prefersReduced ? undefined : { duration: 0.5, delay: 2.5 }}
          className="flex flex-col gap-1.5 text-[13px] text-[var(--text-secondary)] font-medium"
        >
          <div className="flex items-center gap-2">
            <ChevronRight className="h-3 w-3 text-[var(--status-success)] opacity-70" /> <span>Resolving dependencies...</span>
          </div>
          <div className="flex items-center gap-2">
            <ChevronRight className="h-3 w-3 text-[var(--status-success)] opacity-70" /> <span>Fetching packages...</span>
          </div>
          <div className="flex items-center gap-2">
            <ChevronRight className="h-3 w-3 text-[var(--status-success)] opacity-70" /> <span>Linking binaries...</span>
          </div>
          <div className="mt-2 text-[var(--status-success)] font-semibold">added 142 packages in 1.4s</div>
        </MotionDiv>
      </div>
    </div>
  );
}
