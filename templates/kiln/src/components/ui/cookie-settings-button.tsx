'use client';

import { useState } from 'react';

const CONSENT_STORAGE_KEY = 'cookie-consent-v1';

interface CookieSettingsButtonProps {
  className?: string;
}

export function CookieSettingsButton({ className }: CookieSettingsButtonProps) {
  const [status, setStatus] = useState<'idle' | 'saving' | 'done' | 'error'>('idle');

  const resetConsent = async (): Promise<void> => {
    setStatus('saving');
    try {
      await fetch('/api/consent', {
        method: 'DELETE',
        credentials: 'include',
      });
      window.localStorage.removeItem(CONSENT_STORAGE_KEY);
      window.dispatchEvent(new CustomEvent('cookie-consent-reset'));
      setStatus('done');
    } catch {
      setStatus('error');
    }
  };

  return (
    <button
      type="button"
      onClick={() => void resetConsent()}
      disabled={status === 'saving'}
      className={className}
    >
      {status === 'saving'
        ? 'Opening cookie settings...'
        : status === 'done'
          ? 'Cookie settings opened'
          : status === 'error'
            ? 'Retry cookie settings'
            : 'Cookie settings'}
    </button>
  );
}
