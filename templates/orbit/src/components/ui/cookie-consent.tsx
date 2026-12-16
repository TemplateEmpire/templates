"use client";

/* DEMO_CONTENT
 * Cookie-consent banner — compliance / ePrivacy / UK GDPR.
 *
 * Reject and Accept render at PARITY (same size, same neutral styling)
 * per ICO / CNIL / EDPB guidance. Per-category toggles for analytics /
 * marketing / functional. `essential` is always-on (PECR Reg 6).
 */

import { useEffect, useState } from "react";
import Link from "next/link";
import { Cookie, X } from "lucide-react";
import { SITE } from "@/lib/site";
import { CONSENT_REOPEN_EVENT, DEFAULT_REJECT, getConsent, saveConsent } from "@/lib/cookie-consent";

// Note: do NOT re-export `getConsent` from this module. The banner is
// `"use client"`; re-exporting forces any caller into the client bundle.
// Server / non-banner client code should import from
// `@/lib/cookie-consent` directly.

export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const [showCustomise, setShowCustomise] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [functional, setFunctional] = useState(false);

  useEffect(() => {
    if (!SITE.cookieConsent.enabled) return;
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
    if (!SITE.cookieConsent.enabled) return;

    type NavigatorWithGPC = Navigator & { globalPrivacyControl?: boolean };
    const nav = navigator as NavigatorWithGPC;
    if (nav.globalPrivacyControl === true) {
      saveConsent({ ...DEFAULT_REJECT, version: SITE.cookieConsent.version });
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
    saveConsent({ analytics: true, marketing: true, functional: true, essential: true, version: SITE.cookieConsent.version });
    broadcast();
    setOpen(false);
  };

  const rejectAll = () => {
    saveConsent({ ...DEFAULT_REJECT, version: SITE.cookieConsent.version });
    broadcast();
    setOpen(false);
  };

  const saveCustom = () => {
    saveConsent({ analytics, marketing, functional, essential: true, version: SITE.cookieConsent.version });
    broadcast();
    setOpen(false);
  };

  if (!open) return null;

  return (
    <div
      role="region"
      aria-labelledby="cookie-consent-title"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-5 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-1 items-start gap-3">
          <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-[var(--brand-accent-text)]" aria-hidden="true" />
          <div>
            <p id="cookie-consent-title" className="mb-1 text-sm font-semibold text-[var(--text-primary)]">
              We use cookies
            </p>
            <p className="text-xs leading-relaxed text-[var(--text-secondary)]">
              Strictly-necessary cookies keep the site working. With your consent we may also load analytics, marketing, and functional cookies. You can accept or reject non-essential cookies, or customise per category.
              {" "}
              <Link href="/cookie-policy/" className="underline hover:text-[var(--text-primary)]">Read our cookie policy.</Link>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 md:flex-row md:items-center">
          <button
            type="button"
            onClick={rejectAll}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--border-subtle)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
          >
            Reject all
          </button>
          <button
            type="button"
            onClick={acceptAll}
            className="inline-flex min-h-11 items-center justify-center rounded-md border border-[var(--border-subtle)] px-4 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--bg-elevated)]"
          >
            Accept all
          </button>
          <button
            type="button"
            onClick={() => setShowCustomise((v) => !v)}
            aria-expanded={showCustomise}
            aria-controls="cookie-consent-categories"
            className="inline-flex min-h-11 items-center justify-center rounded-md px-3 text-sm text-[var(--text-secondary)] transition-colors hover:text-[var(--text-primary)]"
          >
            Customise
          </button>
        </div>
      </div>

      {showCustomise && (
        <div id="cookie-consent-categories" className="border-t border-[var(--border-subtle)]">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-5">
            <CategoryToggle label="Essential" description="Strictly necessary for the site to function. Always on." alwaysOn />
            <CategoryToggle label="Functional" description="Remember your preferences (theme, language)." checked={functional} onChange={setFunctional} />
            <CategoryToggle label="Analytics" description="Aggregate, anonymous usage data so we can improve the product." checked={analytics} onChange={setAnalytics} />
            <CategoryToggle label="Marketing" description="Personalised advertising and conversion tracking." checked={marketing} onChange={setMarketing} />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowCustomise(false)}
                aria-label="Close customise panel"
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={saveCustom}
                className="inline-flex min-h-11 items-center justify-center rounded-md bg-[var(--brand-accent-solid)] px-4 text-sm font-medium text-white transition-colors hover:bg-[var(--brand-accent-hover)]"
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
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
      <div>
        <p className="text-sm font-medium text-[var(--text-primary)]">{label}</p>
        <p className="text-xs text-[var(--text-secondary)]">{description}</p>
      </div>
      <span className="inline-flex h-6 w-6 shrink-0 items-center justify-center">
        <input
          type="checkbox"
          checked={alwaysOn ? true : Boolean(checked)}
          disabled={alwaysOn}
          onChange={alwaysOn ? undefined : (e) => onChange?.(e.target.checked)}
          aria-label={`${label} cookies`}
          className="h-6 w-6 rounded disabled:opacity-50"
        />
      </span>
    </label>
  );
}
