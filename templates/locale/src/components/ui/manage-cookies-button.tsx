"use client";

import { SITE_CONFIG } from "@/lib/site-config";
import { CONSENT_REOPEN_EVENT } from "@/lib/cookie-consent";

export function ManageCookiesButton() {
  if (!SITE_CONFIG.cookieConsent.enabled) return null;
  return (
    <button
      type="button"
      onClick={() => window.dispatchEvent(new Event(CONSENT_REOPEN_EVENT))}
      className="min-h-9 text-sm text-muted-foreground hover:text-foreground transition-colors text-left"
    >
      Cookie preferences
    </button>
  );
}
