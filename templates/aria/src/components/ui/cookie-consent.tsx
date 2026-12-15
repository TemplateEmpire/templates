/* DEMO_CONTENT */
/*
 * Cookie-consent banner - ePrivacy / UK GDPR.
 *
 * Three button states:
 *   - Accept all
 *   - Reject all       (PARITY with Accept all - same size/colour weight)
 *   - Customise        (secondary; opens per-category toggles)
 *
 * Choice persisted in localStorage under a versioned key. Bump
 * SITE_CONFIG.cookieConsent.version to re-prompt returning users after a
 * policy change. The banner is disabled by default because the kit ships no
 * analytics out of the box.
 */
"use client";

import { useEffect, useRef, useState } from "react";
import { SITE_CONFIG } from "@/lib/site-config";
import { CONSENT_REOPEN_EVENT, DEFAULT_REJECT, getConsent, hasPrivacySignal, saveConsent } from "@/lib/cookie-consent";
import { CookieConsentBanner } from "@/components/ui/cookie-consent-parts";

// Re-export so existing callers can keep importing from the banner module.
export { getConsent } from "@/lib/cookie-consent";

export function CookieConsent() {
  const bannerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [showCustomise, setShowCustomise] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [functional, setFunctional] = useState(false);

  useEffect(() => {
    if (!SITE_CONFIG.cookieConsent.enabled) return;
    const reopen = () => {
      // Hydrate per-category state from saved consent so the toggles
      // reflect the user's prior choices. Without this, reopening from
      // ManageCookiesButton shows all toggles off and saving silently
      // revokes the existing consent.
      const saved = getConsent();
      if (saved) {
        setAnalytics(saved.analytics);
        setMarketing(saved.marketing);
        setFunctional(saved.functional);
      }
      setShowCustomise(false);
      setOpen(true);
    };
    window.addEventListener(CONSENT_REOPEN_EVENT, reopen);
    return () => window.removeEventListener(CONSENT_REOPEN_EVENT, reopen);
  }, []);

  useEffect(() => {
    if (!SITE_CONFIG.cookieConsent.enabled) return;
    if (hasGlobalPrivacyControl() || hasPrivacySignal()) {
      saveConsent({ ...DEFAULT_REJECT, version: SITE_CONFIG.cookieConsent.version });
      broadcastConsentChange();
      return;
    }
    if (getConsent() === null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe one-time read
      setOpen(true);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const body = document.body;
    const previousRootPadding = root.style.scrollPaddingBottom;
    const previousBodyPadding = body.style.paddingBottom;
    const reserveBannerSpace = () => {
      const height = bannerRef.current?.offsetHeight ?? 0;
      const spacing = height > 0 ? `${height + 24}px` : "max(12rem, 35vh)";
      root.style.scrollPaddingBottom = spacing;
      body.style.paddingBottom = spacing;
    };
    reserveBannerSpace();
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(reserveBannerSpace) : null;
    if (observer && bannerRef.current) observer.observe(bannerRef.current);
    window.addEventListener("resize", reserveBannerSpace);
    return () => {
      observer?.disconnect();
      window.removeEventListener("resize", reserveBannerSpace);
      root.style.scrollPaddingBottom = previousRootPadding;
      body.style.paddingBottom = previousBodyPadding;
    };
  }, [open]);

  const closeWithConsent = (consent: Parameters<typeof saveConsent>[0]) => {
    saveConsent(consent);
    broadcastConsentChange();
    setOpen(false);
  };

  const acceptAll = () => {
    closeWithConsent({ analytics: true, marketing: true, functional: true, essential: true, version: SITE_CONFIG.cookieConsent.version });
  };

  const rejectAll = () => {
    closeWithConsent({ ...DEFAULT_REJECT, version: SITE_CONFIG.cookieConsent.version });
  };

  const saveCustom = () => {
    closeWithConsent({ analytics, marketing, functional, essential: true, version: SITE_CONFIG.cookieConsent.version });
  };

  if (!open) return null;

  return (
    <CookieConsentBanner
      bannerRef={bannerRef}
      showCustomise={showCustomise}
      analytics={analytics}
      marketing={marketing}
      functional={functional}
      onAcceptAll={acceptAll}
      onRejectAll={rejectAll}
      onToggleCustomise={() => setShowCustomise((v) => !v)}
      onCloseCustomise={() => setShowCustomise(false)}
      onSaveCustom={saveCustom}
      onAnalyticsChange={setAnalytics}
      onMarketingChange={setMarketing}
      onFunctionalChange={setFunctional}
    />
  );
}

function broadcastConsentChange() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("cookie-consent-change"));
  }
}

function hasGlobalPrivacyControl() {
  if (typeof navigator === "undefined") return false;
  type NavigatorWithGlobalPrivacyControl = Navigator & { globalPrivacyControl?: boolean };
  return (navigator as NavigatorWithGlobalPrivacyControl).globalPrivacyControl === true;
}
