'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';

const CONSENT_STORAGE_KEY = 'cookie-consent-v1';
const SESSION_STORAGE_KEY = 'analytics-session-id';

interface StoredConsent {
  recorded?: boolean;
  analytics?: boolean;
}

function hasAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return false;
    const consent = JSON.parse(raw) as StoredConsent;
    return consent.recorded === true && consent.analytics === true;
  } catch {
    return false;
  }
}

function getSessionId(): string {
  const existing = window.sessionStorage.getItem(SESSION_STORAGE_KEY);
  if (existing) return existing;

  const id = typeof window.crypto?.randomUUID === 'function'
    ? window.crypto.randomUUID()
    : `session-${Date.now()}-${Math.random().toString(36).slice(2)}`;
  window.sessionStorage.setItem(SESSION_STORAGE_KEY, id);
  return id;
}

function getSource(): string {
  const params = new URLSearchParams(window.location.search);
  const utmSource = params.get('utm_source');
  if (utmSource) return utmSource.slice(0, 30);

  if (!document.referrer) return 'direct';
  try {
    return new URL(document.referrer).hostname.slice(0, 30);
  } catch {
    return 'referral';
  }
}

function currentPath(): string {
  return window.location.pathname;
}

export function PageViewTracker() {
  const pathname = usePathname();

  useEffect(() => {
    let trackedPath = '';

    const track = (): void => {
      if (!hasAnalyticsConsent()) return;

      const pagePath = currentPath();
      if (pagePath === trackedPath) return;
      trackedPath = pagePath;

      void fetch('/api/analytics/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        keepalive: true,
        body: JSON.stringify({
          pagePath,
          referrer: document.referrer || undefined,
          source: getSource(),
          sessionId: getSessionId(),
        }),
      });
    };

    const handleConsentChange = (): void => track();

    track();
    window.addEventListener('cookie-consent-change', handleConsentChange);
    return () => window.removeEventListener('cookie-consent-change', handleConsentChange);
  }, [pathname]);

  return null;
}
