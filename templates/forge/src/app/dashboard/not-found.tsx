"use client";

import Link from "next/link";
import { Terminal, ArrowLeft } from "lucide-react";
import { smoothFadeUp, smoothStagger } from "@/lib/animations/smooth";
import { MotionDiv, MotionH1, MotionP } from "@/lib/motion";

export default function DashboardNotFound() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <MotionDiv variants={smoothStagger} initial="hidden" animate="visible" className="w-full max-w-md text-center">
        {/* Mono badge */}
        <MotionDiv variants={smoothFadeUp} className="mb-6 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-primary)] bg-[var(--bg-surface)] px-3 py-1.5 font-mono text-xs text-[var(--text-tertiary)]">
            <Terminal className="h-3.5 w-3.5 text-[var(--brand-accent)]" />
            HTTP 404: Not Found
          </span>
        </MotionDiv>

        {/* Big 404 */}
        <MotionP
          variants={smoothFadeUp}
          className="font-mono text-[7rem] font-bold leading-none tracking-tighter text-[var(--brand-accent)]/20"
        >
          404
        </MotionP>

        <MotionH1 variants={smoothFadeUp} className="mt-2 text-2xl font-semibold text-[var(--text-primary)]">
          Page not found
        </MotionH1>
        <MotionP variants={smoothFadeUp} className="mt-3 text-sm text-[var(--text-secondary)]">
          This dashboard route doesn&apos;t exist or has been moved.
        </MotionP>

        <MotionDiv variants={smoothFadeUp} className="mt-8">
          <Link
            href="/dashboard/"
            className="inline-flex items-center gap-2 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to dashboard
          </Link>
        </MotionDiv>
      </MotionDiv>
    </div>
  );
}
