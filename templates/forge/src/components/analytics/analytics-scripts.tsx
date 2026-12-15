"use client";

/* DEMO_CONTENT */

import { useEffect, useState } from "react";
import Script from "next/script";
import { SITE_CONFIG } from "@/lib/site-config";
import { consentStorageKey, getConsent } from "@/lib/cookie-consent";

interface Props {
  gaId: string | undefined;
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
  // Lazy-init: run the consent read once at mount. Safe on server (getConsent
  // returns null when window is undefined). When the banner is disabled, block
  // optional analytics rather than bypassing consent/GPC handling.
  const [consented, setConsented] = useState<boolean>(() => {
    if (!SITE_CONFIG.cookieConsent.enabled) return false;
    return getConsent()?.analytics === true;
  });

  useEffect(() => {
    if (!SITE_CONFIG.cookieConsent.enabled) return;

    // Re-read consent when the user updates it via the banner. The banner
    // writes to localStorage; we listen for the storage event (other tabs)
    // and a custom event we fire from the banner on save (this tab).
    const read = () => {
      const next = getConsent()?.analytics === true;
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

  return (
    <>
      <Script src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`} strategy="afterInteractive" />
      <Script id="ga-init" strategy="afterInteractive">{`
        window.dataLayer=window.dataLayer||[];
        function gtag(){dataLayer.push(arguments);}
        gtag('js',new Date());
        gtag('config','${gaId}');
      `}</Script>
    </>
  );
}
