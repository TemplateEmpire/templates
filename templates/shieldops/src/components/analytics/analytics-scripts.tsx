"use client";

/* DEMO_CONTENT
 * Consent-gated analytics injection (CLIENT-ONLY).
 *
 * Reads the saved cookie-consent choice via `getConsent()` and only loads the
 * analytics SDK when the user has granted analytics consent. Without consent
 * gating the SDK fires the moment the page loads regardless of consent, which
 * defeats the entire compliance scaffold (ePrivacy / UK GDPR / EU GDPR
 * violation). This is the **client-side** loader — the matching client-side
 * runtime to the banner UI in `src/components/ui/cookie-consent.tsx`. Server-
 * rendered third-party scripts (e.g. those baked into a layout `<head>`) are
 * NOT covered by this gate; gate those at the SSR layer instead.
 *
 * Behaviour:
 *   - If `SITE_CONFIG.cookieConsent.enabled === false` (kit default — no
 *     analytics shipped), and `gaId` is set, GA loads immediately. This keeps
 *     the kit's out-of-the-box behaviour stable for developers who haven't yet
 *     wired the banner.
 *   - If `SITE_CONFIG.cookieConsent.enabled === true`, GA loads only when
 *     `getConsent()?.analytics === true` AND `navigator.globalPrivacyControl`
 *     is not asserted. GPC overrides any prior `analytics: true` because GPC
 *     is the authoritative opt-out signal in California / Colorado /
 *     Connecticut / others — even if the user previously consented, an
 *     enabled GPC must be honoured (US state-privacy DUF/CCPA agreements).
 *   - The component re-renders when the user updates their choice via the
 *     banner (custom event in this tab) or storage events from other tabs.
 *
 * To swap GA for another vendor (Plausible, PostHog, Fathom, Umami), copy the
 * <Script> block and replace the `src=` / init code.
 */

import { useEffect, useState } from "react";
import Script from "next/script";
import { SITE_CONFIG } from "@/config/site";
import { consentStorageKey, getConsent } from "@/lib/cookie-consent";

interface Props {
  gaId: string | undefined;
}

/** Returns true only when analytics may legitimately fire — i.e. consent
 *  granted AND GPC not asserted. SSR-safe (returns false when window is
 *  undefined so analytics never loads on the server). */
function isAnalyticsAllowed(): boolean {
  if (!SITE_CONFIG.cookieConsent.enabled) return true;
  if (typeof navigator !== "undefined" && (navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) {
    return false;
  }
  return getConsent()?.analytics === true;
}

function revokeAnalyticsConsent() {
  // Only deny analytics_storage — this is called when analytics consent
  // transitions accepted → denied. Marketing consent is tracked separately
  // (ConsentChoice.marketing); denying ad_storage here would incorrectly
  // revoke marketing storage even when the user's marketing consent is
  // still true.
  const w = window as typeof window & { dataLayer?: unknown[] };
  (w.dataLayer ??= []).push(["consent", "update", { analytics_storage: "denied" }]);
}

export function AnalyticsScripts({ gaId }: Props) {
  // SSR-safe pattern: start unconsented, then sync from localStorage after
  // mount. Reading consent via `isAnalyticsAllowed()` during the useState
  // initialiser would cause a hydration mismatch — the server has no
  // window/localStorage and returns false; the client first render may
  // return true from a previously persisted consent. Mirrors the
  // ThemeProvider + dashboard-shell pattern.
  const [consented, setConsented] = useState<boolean>(false);

  // Sync consent state from localStorage AFTER mount.
  useEffect(() => {
    if (isAnalyticsAllowed()) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe hydration sync, mirrors ThemeProvider + dashboard-shell pattern
      setConsented(true);
    }
  }, []);

  useEffect(() => {
    if (!SITE_CONFIG.cookieConsent.enabled) return;

    // Re-read consent when the user updates it via the banner. The banner
    // writes to localStorage; we listen for the storage event (other tabs)
    // and a custom event the banner dispatches in the originating tab.
    const read = () => {
      const next = isAnalyticsAllowed();
      setConsented((prev) => {
        if (prev && !next) revokeAnalyticsConsent();
        return next;
      });
    };
    const onStorage = (e: StorageEvent) => {
      if (e.key === consentStorageKey()) read();
    };
    const onConsentChange = () => read();
    window.addEventListener("storage", onStorage);
    window.addEventListener("cookie-consent-change", onConsentChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("cookie-consent-change", onConsentChange);
    };
  }, []);

  if (!gaId || !consented) return null;

  // JSON.stringify hardens against accidental script-injection if `gaId` ever
  // becomes user-controlled or contains unexpected characters. Belt-and-braces
  // alongside the env-var-only convention.
  const gaIdJson = JSON.stringify(gaId);

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">{`
        window.dataLayer=window.dataLayer||[];
        function gtag(){dataLayer.push(arguments);}
        gtag('js',new Date());
        gtag('config',${gaIdJson});
      `}</Script>
    </>
  );
}
