'use client';

import { Button } from '@/components/ui/button';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  return (
    <main id="main-content" tabIndex={-1} className="flex flex-col items-center justify-center min-h-screen text-center px-4">
      <h1 className="text-6xl font-bold text-destructive mb-4">500</h1>
      <h2 className="text-xl font-semibold mb-2">Service Disruption</h2>
      <p className="text-muted-foreground text-sm max-w-md mb-2">
        We&apos;re experiencing a temporary service issue. Please try again in a moment.
      </p>
      {error.digest && (
        <p className="text-xs text-muted-foreground mb-6">
          Error ID: {error.digest}
        </p>
      )}
      <Button onClick={reset} variant="outline">
        Try Again
      </Button>
    </main>
  );
}
