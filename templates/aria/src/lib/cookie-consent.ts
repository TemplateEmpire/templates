/* DEMO_CONTENT */
/*
 * Cookie-consent storage helpers, extracted from the banner UI component so
 * server components, analytics gating code, and any non-React module can read
 * the user's saved choice without pulling the banner UI into the bundle.
 *
 * The UI lives in `src/components/ui/cookie-consent.tsx` and imports from here.
 */

import { SITE_CONFIG } from "@/lib/site-config";

export interface ConsentChoice {
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
  essential: true; // always on: strictly-necessary cookies are exempt under PECR Reg 6
  version: number;
}

export const DEFAULT_REJECT: ConsentChoice = {
  analytics: false,
  marketing: false,
  functional: false,
  essential: true,
  version: 1,
};

export function consentStorageKey(): string {
  return `cookie-consent-v${SITE_CONFIG.cookieConsent.version}`;
}

export function hasPrivacySignal(): boolean {
  if (typeof window === "undefined") return false;
  type NavigatorWithPrivacySignals = Navigator & { globalPrivacyControl?: boolean; doNotTrack?: string };
  type WindowWithDnt = Window & { doNotTrack?: string };
  const nav = navigator as NavigatorWithPrivacySignals;
  const win = window as WindowWithDnt;
  return nav.globalPrivacyControl === true || nav.doNotTrack === "1" || win.doNotTrack === "1";
}

/** Read the saved consent choice. Returns null if no choice has been made. */
export function getConsent(): ConsentChoice | null {
  if (typeof window === "undefined") return null;
  if (hasPrivacySignal()) return { ...DEFAULT_REJECT, version: SITE_CONFIG.cookieConsent.version };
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
  try {
    localStorage.setItem(consentStorageKey(), JSON.stringify(choice));
  } catch {
    // localStorage unavailable (private mode, quota), so silently no-op.
    // The banner will re-prompt on next visit.
  }
}
