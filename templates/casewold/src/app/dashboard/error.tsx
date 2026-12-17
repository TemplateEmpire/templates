"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, RefreshCw, ArrowLeft, LayoutDashboard } from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function DashboardError({ error, reset }: ErrorPageProps) {
  const router = useRouter();
  useEffect(() => {
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  return (
    <div className="flex flex-1 items-center justify-center p-8">
      <div className="w-full max-w-md text-center animate-enter">
        <div className="mb-6 flex justify-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl [border:1px_solid_color-mix(in_srgb,var(--severity-error)_20%,transparent)] [background:color-mix(in_srgb,var(--severity-error)_10%,transparent)]">
            <AlertTriangle className="h-9 w-9 text-[var(--severity-error)]" />
          </div>
        </div>

        <p className="mb-1.5 text-xs font-semibold uppercase tracking-widest text-[var(--severity-error)]">
          Error
        </p>

        <h1 className="mb-3 text-xl font-bold text-(--text-primary)">
          Something went wrong
        </h1>

        <p className="mb-2 text-sm text-(--text-secondary)">
          This section failed to load. Try refreshing or navigate to another page.
        </p>

        {error.digest && (
          <p className="mb-6 text-xs text-(--text-tertiary)">
            ID: <code className="rounded bg-tint/5 px-1.5 py-0.5 font-mono">{error.digest}</code>
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="flex items-center gap-2 rounded-xl bg-(--brand-accent) px-4 py-2.5 text-sm font-medium text-(--on-accent) transition-colors hover:bg-(--brand-accent-hover)"
          >
            <RefreshCw className="h-4 w-4" />
            Try Again
          </button>
          <button
            type="button"
            onClick={() => { if (window.history.length > 1) window.history.back(); else router.push("/dashboard/"); }}
            className="flex items-center gap-2 rounded-xl border border-tint/10 px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-tint/20 hover:text-(--text-primary)"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
          <Link
            href="/dashboard/"
            className="flex items-center gap-2 rounded-xl border border-tint/10 px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-tint/20 hover:text-(--text-primary)"
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </Link>
        </div>
      </div>
    </div>
  );
}
