'use client';

/**
 * Cookie consent banner.
 *
 * Renders a fixed-position banner with `Accept all` and `Reject all` buttons
 * at visual parity (same component class, same size, same position)
 * #8 is a P0 ship-blocker if these are not at parity (dark patterns).
 *
 * Stores the user's choice in two places:
 *   1. localStorage `cookie-consent-v1` — full granular state for client SDKs.
 *   2. httpOnly `consent` cookie via POST /api/consent — readable by the
 *      server middleware so server-side analytics initialisation can be
 *      consent-gated too.
 *
 * Honours `navigator.globalPrivacyControl` on first paint.
 * If GPC is true, the banner does not render and consent is auto-recorded as
 * `{analytics: false, marketing: false}` so developers start from a conservative
 * default in regimes that recognise opt-out preference signals.
 *
 * Reads strings from `SITE_CONFIG.cookieConsent` so developers can localise without
 * editing this component.
 */

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { SITE_CONFIG } from '@/lib/site-config';

const STORAGE_KEY = 'cookie-consent-v1';

export type ConsentState = {
  /** Marker that the user actually made a choice (vs the absence of the cookie). */
  recorded: boolean;
  /** Non-essential analytics SDKs (Plausible, PostHog, Segment, GA, etc.). */
  analytics: boolean;
  /** Non-essential marketing SDKs (ad pixels, retargeting, conversion tracking). */
  marketing: boolean;
  /** ISO timestamp of when the choice was made. */
  recordedAt: string;
  /** How consent was recorded — banner click, settings update, GPC signal, or migrated default. */
  source: 'banner' | 'gpc' | 'settings' | 'migration';
};

function readConsent(): ConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    if (typeof parsed.recorded !== 'boolean') return null;
    return {
      recorded: parsed.recorded,
      analytics: !!parsed.analytics,
      marketing: !!parsed.marketing,
      recordedAt: typeof parsed.recordedAt === 'string' ? parsed.recordedAt : '',
      source:
        parsed.source === 'gpc' || parsed.source === 'settings' || parsed.source === 'migration'
          ? parsed.source
          : 'banner',
    };
  } catch {
    return null;
  }
}

async function writeConsent(state: ConsentState): Promise<void> {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // localStorage may be blocked in some browsers / private modes — the server
    // mirror below is the source of truth in that case.
  }
  // Mirror to the server so middleware can read consent on every request.
  // Best-effort — if it fails the localStorage flag still gates client SDKs.
  try {
    await fetch('/api/consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        analytics: state.analytics,
        marketing: state.marketing,
        source: state.source,
      }),
      credentials: 'include',
    });
  } catch {
    // Network failure — server middleware will fall back to the default-deny path.
  }
  // Notify any client analytics SDKs that consent state changed.
  window.dispatchEvent(new CustomEvent('cookie-consent-change', { detail: state }));
}

function gpcSignalled(): boolean {
  if (typeof navigator === 'undefined') return false;
  // navigator.globalPrivacyControl is a standardised property as of Sept 2025.
  return (
    (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true
  );
}

export function CookieConsent() {
  // `null` = not yet decided whether to show (initial render before mount);
  // `'show'` = render banner; `'hide'` = banner dismissed / answered.
  const [visibility, setVisibility] = useState<null | 'show' | 'hide'>(null);
  const cfg = SITE_CONFIG.cookieConsent;

  useEffect(() => {
    const handleReset = (): void => {
      if (!gpcSignalled()) setVisibility('show');
    };
    window.addEventListener('cookie-consent-reset', handleReset);

    // Decide visibility once on mount. We wrap in queueMicrotask so the lone
    // setState in this effect runs after the effect body returns — that
    // matches React's `react-hooks/set-state-in-effect` rule, which only
    // permits the synchronous setState pattern when it's the last statement
    // before an early return. Microtask is fine because the banner is
    // visually transient and a 1-tick paint without it is imperceptible.
    queueMicrotask(() => {
      if (gpcSignalled()) {
        const existing = readConsent();
        if (!existing || existing.source !== 'gpc') {
          void writeConsent({
            recorded: true,
            analytics: false,
            marketing: false,
            recordedAt: new Date().toISOString(),
            source: 'gpc',
          });
        }
        setVisibility('hide');
        return;
      }
      setVisibility(readConsent()?.recorded ? 'hide' : 'show');
    });

    return () => window.removeEventListener('cookie-consent-reset', handleReset);
  }, []);

  if (visibility !== 'show') return null;

  const accept = (): void => {
    void writeConsent({
      recorded: true,
      analytics: true,
      marketing: true,
      recordedAt: new Date().toISOString(),
      source: 'banner',
    });
    setVisibility('hide');
  };
  const reject = (): void => {
    void writeConsent({
      recorded: true,
      analytics: false,
      marketing: false,
      recordedAt: new Date().toISOString(),
      source: 'banner',
    });
    setVisibility('hide');
  };

  return (
    <div
      role="dialog"
      aria-labelledby="cookie-consent-title"
      aria-describedby="cookie-consent-body"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background/95 p-4 shadow-lg backdrop-blur md:p-6"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-4 md:flex-row md:items-start md:justify-between">
        <div className="flex-1">
          <h2 id="cookie-consent-title" className="text-base font-semibold text-foreground">
            {cfg.title}
          </h2>
          <p id="cookie-consent-body" className="mt-1 text-sm text-muted-foreground">
            {cfg.body}{' '}
            <Link href={cfg.policyUrl} className="underline hover:no-underline">
              Read our cookie policy
            </Link>
            .
          </p>
        </div>
        {/* Buttons MUST be at visual parity. Same className,
            same size, same group container — no dark patterns where Reject is
            visually demoted (smaller, greyer, hidden behind a "Customise" link). */}
        <div className="flex flex-row gap-2 md:shrink-0">
          <button
            type="button"
            onClick={reject}
            className="inline-flex h-10 min-w-[110px] items-center justify-center rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            {cfg.rejectLabel}
          </button>
          <button
            type="button"
            onClick={accept}
            className="inline-flex h-10 min-w-[110px] items-center justify-center rounded-md border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted"
          >
            {cfg.acceptLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
