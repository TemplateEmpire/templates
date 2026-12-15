"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Terminal, ArrowLeft, RefreshCw } from "lucide-react";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { MotionDiv, MotionH1, MotionP } from "@/lib/motion";

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: ErrorProps) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <MotionDiv variants={smoothStagger} initial="hidden" animate="visible" className="w-full max-w-md text-center">
        {/* Mono badge */}
        <MotionDiv variants={smoothFadeUp} className="mb-6 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--status-error)]/20 bg-[var(--status-error)]/5 px-3 py-1.5 font-mono text-xs text-[var(--status-error)]">
            <Terminal className="h-3.5 w-3.5" />
            HTTP 500: Internal Error
          </span>
        </MotionDiv>

        {/* Big 500 */}
        <MotionP
          variants={smoothFadeUp}
          className="font-mono text-[7rem] font-bold leading-none tracking-tighter text-[var(--status-error)]/20"
        >
          500
        </MotionP>

        <MotionH1 variants={smoothFadeUp} className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
          Something went wrong
        </MotionH1>
        <MotionP variants={smoothFadeUp} className="mt-3 text-sm text-[var(--text-secondary)]">
          An unexpected error occurred in this dashboard section.
        </MotionP>

        {error.digest && (
          <MotionP variants={smoothFadeUp} className="mt-2 font-mono text-xs text-[var(--text-tertiary)]">
            Error ID: {error.digest}
          </MotionP>
        )}

        <MotionDiv variants={smoothFadeUp} className="mt-8 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-md bg-[var(--brand-accent)] px-4 py-2 text-sm font-medium text-[var(--bg-deep)] transition-opacity hover:opacity-90"
          >
            <RefreshCw className="h-4 w-4" />
            Try again
          </button>
          <Link
            href="/dashboard/"
            className="inline-flex items-center gap-2 rounded-md border border-[var(--border-primary)] px-4 py-2 text-sm text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
        </MotionDiv>
      </MotionDiv>
    </div>
  );
}
