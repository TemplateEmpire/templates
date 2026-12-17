'use client';

import { Button } from '@/components/ui/button';

interface NetworkErrorProps {
  message?: string;
  onRetry?: () => void;
}

export function NetworkError({
  message = 'Unable to connect. Please check your internet connection and try again.',
  onRetry,
}: NetworkErrorProps) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[300px] text-center px-4">
      <div className="text-4xl mb-4" aria-hidden="true">
        ⚡
      </div>
      <h2 className="text-lg font-semibold mb-2">Connection Error</h2>
      <p className="text-muted-foreground text-sm max-w-md mb-6">{message}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          Try Again
        </Button>
      )}
    </div>
  );
}
