"use client";

import { SITE } from "@/lib/site";
import { CONSENT_REOPEN_EVENT } from "@/lib/cookie-consent";

export function ManageCookiesButton() {
  if (!SITE.cookieConsent.enabled) return null;
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(CONSENT_REOPEN_EVENT))}
      className="min-h-9 text-sm text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors text-left"
    >
      Cookie preferences
    </button>
  );
}
