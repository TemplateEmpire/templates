'use client';

import { useState } from 'react';
import { X } from 'lucide-react';

export function DemoBanner() {
  const [dismissed, setDismissed] = useState(false);

  if (dismissed) return null;

  return (
    <div className="relative flex items-center justify-center gap-2 bg-warning/10 px-4 py-2 text-center text-sm text-warning-foreground">
      <span>
        All data is mock and for demo purposes only.
      </span>
      <button
        onClick={() => setDismissed(true)}
        className="absolute right-3 rounded p-0.5 transition-colors hover:bg-warning/20"
        aria-label="Dismiss"
      >
        <X className="size-3.5" />
      </button>
    </div>
  );
}
