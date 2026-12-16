"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertTriangle, ArrowLeft, Home, RefreshCw } from "lucide-react";

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function Error({ error, reset }: ErrorPageProps) {
  const router = useRouter();
  useEffect(() => {
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  return (
    <main id="main-content" className="noise-grain relative flex min-h-screen items-center justify-center overflow-hidden bg-(--bg-deep) px-6">
      <div className="pointer-events-none absolute top-1/3 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full [background:color-mix(in_srgb,var(--severity-error)_5%,transparent)] blur-[120px]" />

      <div className="relative w-full max-w-lg text-center animate-enter">
        <div className="mb-6 flex justify-center">
          <div className="flex h-24 w-24 items-center justify-center rounded-3xl [border:1px_solid_color-mix(in_srgb,var(--severity-error)_20%,transparent)] [background:color-mix(in_srgb,var(--severity-error)_10%,transparent)]">
            <AlertTriangle className="h-10 w-10 text-[var(--severity-error)]" />
          </div>
        </div>

        <p className="mb-2 text-xs font-semibold uppercase tracking-widest text-[var(--severity-error)]">
          Something went wrong
        </p>

        <h1 className="mb-3 font-display text-2xl font-bold text-(--text-primary) sm:text-3xl">
          An unexpected error occurred
        </h1>

        <p className="mx-auto mb-8 max-w-sm text-(--text-secondary)">
          Something broke on our end. You can try refreshing the page or head back home while we investigate.
        </p>

        {error.digest && (
          <p className="mb-6 text-xs text-(--text-secondary)">
            Error ID: <code className="rounded bg-tint/5 px-1.5 py-0.5 font-mono">{error.digest}</code>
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
            onClick={() => { if (window.history.length > 1) window.history.back(); else router.push("/"); }}
            className="flex items-center gap-2 rounded-xl border border-tint/10 px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-tint/20 hover:text-(--text-primary)"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </button>
          <Link
            href="/"
            className="flex items-center gap-2 rounded-xl border border-tint/10 px-4 py-2.5 text-sm font-medium text-(--text-secondary) transition-colors hover:border-tint/20 hover:text-(--text-primary)"
          >
            <Home className="h-4 w-4" />
            Home
          </Link>
        </div>
      </div>
    </main>
  );
}
