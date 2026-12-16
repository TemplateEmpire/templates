"use client";

import dynamic from "next/dynamic";

// Lazy-load below-the-fold compliance/analytics components so they don't ship
// in the initial JS bundle on every route. Both render null in the kit's
// default state (cookieConsent.enabled=false, no GA ID), so deferring them
// has zero visible cost — and meaningfully cuts mobile LCP on text-heavy
// routes (terms, privacy, gdpr, security, login).
const CookieConsent = dynamic(
  () => import("@/components/ui/cookie-consent").then((m) => m.CookieConsent),
  { ssr: false },
);
const AnalyticsScripts = dynamic(
  () => import("@/components/analytics/analytics-scripts").then((m) => m.AnalyticsScripts),
  { ssr: false },
);

export function ClientOnlyShell({ gaId }: { gaId: string | undefined }) {
  return (
    <>
      <CookieConsent />
      <AnalyticsScripts gaId={gaId} />
    </>
  );
}
