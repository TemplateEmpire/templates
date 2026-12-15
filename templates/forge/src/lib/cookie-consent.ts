/* DEMO_CONTENT */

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
  try {
    localStorage.setItem(consentStorageKey(), JSON.stringify(choice));
  } catch {
    // localStorage unavailable (private mode, quota) — silently no-op.
    // The banner will re-prompt on next visit.
  }
}
