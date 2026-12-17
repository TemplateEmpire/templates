"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, Home, RefreshCw } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";

const ORB_CENTRE = [0.5, 0.5] as [number, number];
const DESTRUCTIVE_GLOW = [0.855, 0.373, 0.337] as [number, number, number];

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  return (
    <main id="main-content" className="noise-grain relative flex min-h-screen items-center justify-center overflow-hidden bg-(--bg-deep) px-6">
      {/* WebGL ambient glow — shader-based with built-in blue-noise dithering,
          which kills the banding visible on large CSS gaussian blurs. The
          renderer guards against shader compile failures and lost contexts by
          skipping render; if WebGL is unavailable the canvas stays empty (no
          cascade inside this error boundary). Light mode falls back to a soft
          tinted CSS wash. */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 [html.light_&]:hidden">
        <AmbientGlow centre={ORB_CENTRE} radius={0.55} intensity={0.18} color={DESTRUCTIVE_GLOW} />
      </div>
      <div aria-hidden="true" className="pointer-events-none absolute top-1/2 left-1/2 hidden h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-destructive/8 blur-[120px] [html.light_&]:block" />

      <div className="relative w-full max-w-lg text-center animate-enter">
        <div className="mb-6 flex justify-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-destructive/20 bg-destructive/10">
            <AlertTriangle className="h-10 w-10 text-destructive" />
          </div>
        </div>

        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-destructive">
          Something went wrong
        </p>

        <h1 className="mb-3 font-display text-2xl font-bold text-(--text-primary) sm:text-3xl">
          An unexpected error occurred
        </h1>

        <p className="mx-auto mb-8 max-w-sm text-(--text-secondary)">
          Something broke on our end. You can try refreshing the page or head back home while we investigate.
        </p>

        {error.digest && (
          <p className="mb-6 text-xs text-(--text-tertiary)">
            Error ID: <code className="rounded bg-[var(--bg-surface)] px-1.5 py-0.5 font-mono">{error.digest}</code>
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-2 rounded-xl bg-(--brand-accent) px-4 py-2.5 text-sm font-medium text-[var(--bg-deep)] transition-colors hover:bg-(--brand-accent-hover)"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
          <button
            type="button"
            onClick={() => history.back()}
            className="flex items-center gap-2 rounded-xl border border-[var(--border-default)] px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-[var(--border-strong)] hover:text-(--text-primary)"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl border border-[var(--border-default)] px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-[var(--border-strong)] hover:text-(--text-primary)"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
