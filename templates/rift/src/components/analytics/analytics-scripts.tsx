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
 *     banner (custom event in this tab) or storage events from other tabs
 *     (including cross-tab `localStorage.clear()` which fires with
 *     `e.key === null`).
 *
 * SSR-safe init: split into `ssrInitialAllowed()` (deterministic, used as
 * the useState initializer — never reads window/navigator/localStorage)
 * and `isAnalyticsAllowed()` (client-only, called from useEffect after
 * mount). Eliminates the hydration mismatch a previously-consented
 * returning user would otherwise hit when banner is enabled, and ensures
 * those users actually get analytics gated back on after mount.
 *
 * Consent revocation: when the user transitions accepted → denied,
 *   `revokeAnalyticsConsent()` emits a GA consent-mode v2 update
 *   (`analytics_storage: 'denied'`) so the already-mounted GA SDK
 *   stops collecting immediately rather than waiting for a page reload.
 *
 * To swap GA for another vendor (Plausible, PostHog, Fathom, Umami), copy the
 * <Script> block and replace the `src=` / init code.
 */

import { useEffect, useState } from "react";
import Script from "next/script";
import { SITE_CONFIG } from "@/lib/site-config";
import { consentStorageKey, getConsent } from "@/lib/cookie-consent";

interface Props {
  gaId: string | undefined;
}

/** Client-only: returns true when analytics may legitimately fire RIGHT NOW.
 *  Reads `navigator` + `localStorage` — must NOT be called during SSR.
 *  Called from the useEffect below after mount, never from the useState
 *  initializer. */
function isAnalyticsAllowed(): boolean {
  if (!SITE_CONFIG.cookieConsent.enabled) return false;
  if ((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl) {
    return false;
  }
  return getConsent()?.analytics === true;
}

/** SSR-safe: the value used as the useState initializer. Deterministic —
 *  reads only build-time config, never window/navigator/localStorage —
 *  so SSR and the first client render produce identical HTML even for a
 *  previously-consented returning user. The post-mount effect below
 *  reconciles to the real client value. */
function ssrInitialAllowed(): boolean {
  return !SITE_CONFIG.cookieConsent.enabled;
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
  const [consented, setConsented] = useState<boolean>(ssrInitialAllowed);

  useEffect(() => {
    // No analytics provider configured → skip the post-mount reconcile
    // and the storage / consent-change listeners entirely. The render
    // path returns `null` either way, so doing the work would just burn
    // cycles + listener slots on every page that doesn't wire GA.
    if (!gaId) return;

    // Banner disabled (kit default): the useState initializer already set
    // `consented` to `ssrInitialAllowed()` === true, so GA is mounted and
    // must STAY mounted. Returning here before the reconcile keeps the
    // client value identical to the SSR value (no hydration mismatch) and
    // — critically — avoids `isAnalyticsAllowed()` flipping `consented`
    // back to `false` (it returns false whenever the banner is disabled),
    // which would unmount the GA the developer just wired up.
    if (!SITE_CONFIG.cookieConsent.enabled) return;

    // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: post-mount reconcile to avoid SSR hydration mismatch
    setConsented(isAnalyticsAllowed());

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
      // e.key === null when another tab calls localStorage.clear() —
      // re-read in that case too, otherwise this tab keeps running
      // analytics with stale consent state after a cross-tab clear.
      if (e.key === null || e.key === consentStorageKey()) read();
    };
    const onConsentChange = () => read();
    window.addEventListener("storage", onStorage);
    window.addEventListener("cookie-consent-change", onConsentChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener("cookie-consent-change", onConsentChange);
    };
  }, [gaId]);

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
