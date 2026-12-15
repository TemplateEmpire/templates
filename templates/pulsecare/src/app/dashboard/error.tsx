"use client";

import { useEffect } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowLeft, LayoutDashboard, RefreshCw } from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  return (
    <div className="flex min-h-[60vh] items-center justify-center px-6">
      <div className="w-full max-w-md text-center animate-enter">
        <div className="mb-6 flex justify-center">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/10">
            <AlertTriangle className="h-8 w-8 text-destructive" aria-hidden="true" />
          </div>
        </div>

        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-destructive">
          Dashboard error
        </p>

        <h1 className="mb-3 text-xl font-bold text-foreground sm:text-2xl">
          Something went wrong
        </h1>

        <p className="mx-auto mb-8 max-w-sm text-sm text-muted-foreground">
          An error occurred loading this dashboard section. Try refreshing, or navigate to another area.
        </p>

        {error.digest && (
          <p className="mb-6 text-xs text-muted-foreground">
            Error ID:{" "}
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-xs">
              {error.digest}
            </code>
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try Again
          </button>
          <button
            type="button"
            onClick={() => history.back()}
            className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Go Back
          </button>
          <Link
            href="/dashboard/"
            className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          >
            <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
            Dashboard Home
          </Link>
        </div>
      </div>
    </div>
  );
}
