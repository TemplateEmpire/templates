'use client';

/**
 * Global error boundary. Catches errors thrown during root-layout render
 * (fonts, providers, headers() calls) that the regular error.tsx cannot
 * reach, because it lives inside the root layout it would need to wrap.
 *
 * This component replaces the root layout, so it emits its own <html> and
 * <body> elements while still using the app's tokenised global CSS classes.
 */
interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-background p-4 font-sans text-foreground">
        <main id="main-content" tabIndex={-1} className="max-w-lg text-center">
          <h1 className="mb-4 text-5xl font-bold text-destructive">500</h1>
          <h2 className="mb-2 text-xl font-semibold">Service Disruption</h2>
          <p className="mb-2 text-sm text-muted-foreground">
            We&apos;re experiencing a temporary service issue. Please try again in a moment.
          </p>
          {error.digest ? (
            <p className="mb-6 text-xs text-muted-foreground">Error ID: {error.digest}</p>
          ) : (
            <div className="mb-6" />
          )}
          <button
            onClick={reset}
            className="rounded-md border border-border bg-transparent px-4 py-2 text-sm text-foreground transition-colors hover:bg-muted"
          >
            Try Again
          </button>
        </main>
      </body>
    </html>
  );
}
