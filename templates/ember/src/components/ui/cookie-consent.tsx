"use client";

/* DEMO_CONTENT
 * Cookie-consent banner — ePrivacy / UK GDPR.
 *
 * Three button states (Reject and Accept render at PARITY — same size,
 * same neutral styling — per the ICO / CNIL / EDPB guidance that
 * rejecting must be no harder than accepting; making Accept visually
 * "primary" creates a dark-pattern asymmetry):
 *   - Reject all       (neutral, equal weight to Accept)
 *   - Accept all       (neutral, equal weight to Reject)
 *   - Customise        (secondary; opens per-category toggles)
 *
 * Per-category toggles: analytics / marketing / functional. `essential` is
 * always-on with no toggle (technically necessary cookies are exempt from
 * consent under PECR Reg 6).
 *
 * Choice persisted in localStorage under a versioned key. Bump
 * SITE_CONFIG.cookieConsent.version to re-prompt all returning users
 * after a policy change.
 *
 * The banner is hidden by default (SITE_CONFIG.cookieConsent.enabled = false)
 * because the UI kit ships no analytics out of the box. Enable when you
 * wire actual non-essential scripts; then read the choice via
 * `getConsent()` imported from `@/lib/cookie-consent` (NOT from this
 * banner module — see the no-re-export note below) before injecting any
 * script tag.
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";
import { CONSENT_REOPEN_EVENT, DEFAULT_REJECT, getConsent, saveConsent } from "@/lib/cookie-consent";

// Note: do NOT re-export `getConsent` from this `"use client"` module.
// Server / non-banner client code should import from
// `@/lib/cookie-consent` directly to avoid forcing a client boundary
// and pulling the banner UI into bundles that don't render the banner.

export function CookieConsent() {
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

    // Honour the Global Privacy Control browser signal. California, Colorado,
    // Connecticut, and several other US states require sites to treat GPC as
    // a valid universal opt-out. Visitors with GPC enabled are auto-rejected
    // for non-essential cookies and never see the banner.
    type NavigatorWithGPC = Navigator & { globalPrivacyControl?: boolean };
    const nav = navigator as NavigatorWithGPC;
    if (nav.globalPrivacyControl === true) {
      saveConsent({
        ...DEFAULT_REJECT,
        version: SITE_CONFIG.cookieConsent.version,
      });
      // Notify same-tab listeners that consent changed. Without this dispatch
      // the storage event won't fire in the originating tab, so a previously-
      // consenting user who now has GPC enabled would still see analytics
      // fire from the existing useState initial value until a navigation.
      window.dispatchEvent(new Event("cookie-consent-change"));
      return;
    }

    if (getConsent() === null) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional: SSR-safe one-time read
      setOpen(true);
    }
  }, []);

  const broadcast = () => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(new Event("cookie-consent-change"));
    }
  };

  const acceptAll = () => {
    saveConsent({
      analytics: true,
      marketing: true,
      functional: true,
      essential: true,
      version: SITE_CONFIG.cookieConsent.version,
    });
    broadcast();
    setOpen(false);
  };

  const rejectAll = () => {
    saveConsent({
      ...DEFAULT_REJECT,
      version: SITE_CONFIG.cookieConsent.version,
    });
    broadcast();
    setOpen(false);
  };

  const saveCustom = () => {
    saveConsent({
      analytics,
      marketing,
      functional,
      essential: true,
      version: SITE_CONFIG.cookieConsent.version,
    });
    broadcast();
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="region"
      aria-labelledby="cookie-consent-title"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-(--border) bg-(--card) shadow-2xl"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-5 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-1 items-start gap-3">
          <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-(--primary)" aria-hidden="true" />
          <div>
            <p id="cookie-consent-title" className="mb-1 text-sm font-semibold text-(--fg)">
              We use cookies
            </p>
            <p className="text-xs leading-relaxed text-(--muted-fg)">
              Strictly-necessary cookies keep the site working. With your consent we may also load analytics, marketing, and functional cookies. You can accept or reject non-essential cookies, or customise per category.
              {" "}
              <Link href="/cookie-policy/" className="underline hover:text-(--fg)">Read our cookie policy.</Link>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 md:flex-row md:items-center">
          {/* Reject and Accept must render at the SAME visual weight per
              ePrivacy / UK GDPR guidance. Same component, same classes. */}
          <button
            type="button"
            onClick={rejectAll}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-(--border) px-4 text-sm font-medium text-(--fg) transition-colors hover:bg-(--muted)"
          >
            Reject all
          </button>
          <button
            type="button"
            onClick={acceptAll}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border border-(--border) px-4 text-sm font-medium text-(--fg) transition-colors hover:bg-(--muted)"
          >
            Accept all
          </button>
          <button
            type="button"
            onClick={() => setShowCustomise((v) => !v)}
            aria-expanded={showCustomise}
            aria-controls="cookie-consent-categories"
            className="inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-sm text-(--muted-fg) transition-colors hover:text-(--fg)"
          >
            Customise
          </button>
        </div>
      </div>

      {showCustomise && (
        <div id="cookie-consent-categories" className="border-t border-(--border)">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-5">
            <CategoryToggle
              label="Essential"
              description="Strictly necessary for the site to function. Always on."
              alwaysOn
            />
            <CategoryToggle
              label="Functional"
              description="Remember your preferences (theme, language)."
              checked={functional}
              onChange={setFunctional}
            />
            <CategoryToggle
              label="Analytics"
              description="Aggregate, anonymous usage data so we can improve the product."
              checked={analytics}
              onChange={setAnalytics}
            />
            <CategoryToggle
              label="Marketing"
              description="Personalised advertising and conversion tracking."
              checked={marketing}
              onChange={setMarketing}
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomise(false)}
                aria-label="Close customise panel"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-(--muted-fg) hover:text-(--fg)"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={saveCustom}
                className="inline-flex min-h-11 items-center justify-center rounded-xl bg-(--primary) px-4 text-sm font-medium text-(--primary-fg) transition-colors hover:bg-(--primary-hover)"
              >
                Save preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CategoryToggle({
  label,
  description,
  checked,
  onChange,
  alwaysOn,
}: {
  label: string;
  description: string;
  checked?: boolean;
  onChange?: (next: boolean) => void;
  alwaysOn?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-(--border) bg-(--muted) p-3">
      <div>
        <p className="text-sm font-medium text-(--fg)">{label}</p>
        <p className="text-xs text-(--muted-fg)">{description}</p>
      </div>
      {/* WCAG 2.2 SC 2.5.8 Target Size — checkbox is the named target on a
          consent UI; each toggle must clear 24×24 CSS px independently. */}
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          checked={alwaysOn ? true : Boolean(checked)}
          disabled={alwaysOn}
          onChange={alwaysOn ? undefined : (e) => onChange?.(e.target.checked)}
          aria-label={`${label} cookies`}
          className="h-6 w-6 rounded accent-(--primary) disabled:opacity-50"
        />
      </span>
    </label>
  );
}
