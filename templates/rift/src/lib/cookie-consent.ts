/* DEMO_CONTENT
 * Cookie-consent storage helpers — extracted from the banner UI component so
 * client-side analytics gating code and any non-React client module can read
 * the user's saved choice without pulling the banner UI into the bundle.
 *
 * NOTE: this module is SSR-safe to import (no top-level browser-API
 * access), but its functions only do useful work in the browser:
 * `getConsent()` returns `null` when `window` is undefined and
 * `saveConsent()` silently no-ops. No `"use client"` is needed here;
 * the banner that imports this module carries the directive.
 *
 * The UI lives in `src/components/ui/cookie-consent.tsx` and imports from here.
 */

import { SITE_CONFIG } from "@/lib/site-config";

export interface ConsentChoice {
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
  essential: true; // always on — strictly-necessary cookies are exempt under PECR Reg 6
  version: number;
}

export const DEFAULT_REJECT: ConsentChoice = {
  analytics: false,
  marketing: false,
  functional: false,
  essential: true,
  version: SITE_CONFIG.cookieConsent.version,
};

export function consentStorageKey(): string {
  return `cookie-consent-v${SITE_CONFIG.cookieConsent.version}`;
}

/** Read the saved consent choice. Returns null if no choice has been made. */
export function getConsent(): ConsentChoice | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(consentStorageKey());
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentChoice>;
    return {
      analytics: Boolean(parsed.analytics),
      marketing: Boolean(parsed.marketing),
      functional: Boolean(parsed.functional),
      essential: true,
      version: SITE_CONFIG.cookieConsent.version,
    };
  } catch {
    return null;
  }
}

/** Custom event dispatched by ManageCookiesButton to reopen the banner. */
export const CONSENT_REOPEN_EVENT = "te:open-cookie-consent";

export function saveConsent(choice: ConsentChoice): void {
  // Explicit SSR guard — `localStorage` would throw ReferenceError on
  // the server. Prefer the explicit check over relying on the catch
  // block to swallow it (keeps the SSR-safe contract documented at the
  // top of this file behaviourally true, not exception-driven).
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(consentStorageKey(), JSON.stringify(choice));
  } catch {
    // localStorage unavailable (private mode, quota) — silently no-op.
    // The banner will re-prompt on next visit.
  }
}
