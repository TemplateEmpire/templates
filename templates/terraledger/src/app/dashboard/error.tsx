"use client";

import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface DashboardErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

/**
 * Route-group error boundary for /dashboard/*.
 * Renders inside the dashboard shell so the sidebar and header stay visible on failure —
 * the app-level error.tsx would replace the whole UI otherwise.
 */
export default function DashboardError({ error, reset }: DashboardErrorProps) {
  return (
    <div className="flex h-full min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/10">
        <AlertTriangle className="h-8 w-8 text-destructive" aria-hidden="true" />
      </div>

      <h1 className="mb-2 font-display text-xl font-bold text-foreground sm:text-2xl">
        This view failed to load
      </h1>
      <p className="mx-auto mb-6 max-w-sm text-sm text-muted-foreground">
        The rest of the dashboard is still available. You can retry the view or navigate elsewhere using the sidebar.
      </p>

      {error.digest && (
        <p className="mb-5 text-xs text-muted-foreground">
          Error ID: <code className="rounded bg-muted px-1.5 py-0.5 font-mono">{error.digest}</code>
        </p>
      )}

      <Button onClick={reset} className="gap-2">
        <RefreshCw className="h-4 w-4" />
        Retry
      </Button>
    </div>
  );
}
