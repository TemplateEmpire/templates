"use client";

import { AlertTriangle, RefreshCw, ArrowLeft } from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: ErrorPageProps) {

  return (
    <div className="flex flex-1 items-center justify-center min-h-[60vh] px-6">
      <div className="text-center max-w-md">
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-critical/20 bg-critical/10">
            <AlertTriangle className="h-8 w-8 text-critical" />
          </div>
        </div>

        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-critical">
          Dashboard error
        </p>

        <h1 className="mb-3 text-xl font-bold text-foreground">
          Something went wrong
        </h1>

        <p className="mb-6 text-sm text-muted-foreground leading-relaxed">
          An unexpected error occurred in this section. Your data is safe: try refreshing or navigating away.
        </p>

        {error.digest && (
          <p className="mb-6 text-xs text-muted-foreground">
            Error ID: <code className="rounded bg-muted px-1.5 py-0.5 font-mono">{error.digest}</code>
          </p>
        )}

        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-2 rounded-lg bg-critical px-4 py-2.5 text-sm font-medium text-[var(--critical-foreground)] hover:bg-critical/90 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
          <button
            type="button"
            onClick={() => history.back()}
            className="flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
        </div>
      </div>
    </div>
  );
}
