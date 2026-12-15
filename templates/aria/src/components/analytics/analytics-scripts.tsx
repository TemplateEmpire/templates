/* DEMO_CONTENT */
/*
 * Consent-gated analytics injection.
 *
 * Reads the saved cookie-consent choice via `getConsent()` and only loads the
 * analytics SDK when the user has granted analytics consent. This is the
 * server-side complement to the cookie banner. Without it, the SDK fires the
 * moment the page loads regardless of consent, which defeats the entire
 * compliance scaffold (ePrivacy / UK GDPR / EU GDPR violation).
 *
 * Behaviour:
 *   - If `gaId` is unset, nothing loads.
 *   - If `gaId` is set, GA loads only when `getConsent()?.analytics === true`.
 *     This fails closed if a developer sets the env var before enabling or testing
 *     the banner, preventing a silent consent bypass.
 *   - The component re-renders when the user updates their choice via the
 *     banner storage/custom events.
 *
 * To swap GA for another vendor (Plausible, PostHog, Fathom, Umami), copy the
 * <Script> block and replace the `src=` / init code.
 */
"use client";

import { useEffect, useState } from "react";
import Script from "next/script";
import { consentStorageKey, getConsent, hasPrivacySignal } from "@/lib/cookie-consent";

interface Props {
  gaId: string | undefined;
}

export function AnalyticsScripts({ gaId }: Props) {
  // Lazy-init: run the consent read once at mount. Safe on server: getConsent
  // returns null when window is undefined, so analytics never loads before an
  // explicit analytics consent exists.
  const [consented, setConsented] = useState<boolean>(() => {
    if (!gaId) return false;
    if (hasPrivacySignal()) return false;
    return getConsent()?.analytics === true;
  });

  useEffect(() => {
    if (!gaId) return;

    // Re-read consent when the user updates it via the banner. The banner
    // writes to localStorage; we listen for the storage event (other tabs)
    // and a custom event we fire from the banner on save (this tab).
    const read = () => setConsented(!hasPrivacySignal() && getConsent()?.analytics === true);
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
  }, [gaId]);

  if (!gaId || !consented) return null;

  return (
    <>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="afterInteractive"
      />
      <Script id="ga-init" strategy="afterInteractive">{`
        window.dataLayer=window.dataLayer||[];
        function gtag(){dataLayer.push(arguments);}
        gtag('js',new Date());
        gtag('config','${gaId}');
      `}</Script>
    </>
  );
}
