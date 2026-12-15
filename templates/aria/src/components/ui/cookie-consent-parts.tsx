/* DEMO_CONTENT */
/*
 * Cookie banner copy and category descriptions are template placeholders.
 * Replace with your approved cookie categories, vendor list, and consent text
 * before publishing with real tracking scripts.
 */
"use client";

import { Cookie, X } from "lucide-react";

interface CookieConsentBannerProps {
  bannerRef: React.RefObject<HTMLDivElement | null>;
  showCustomise: boolean;
  analytics: boolean;
  marketing: boolean;
  functional: boolean;
  onAcceptAll: () => void;
  onRejectAll: () => void;
  onToggleCustomise: () => void;
  onCloseCustomise: () => void;
  onSaveCustom: () => void;
  onAnalyticsChange: (next: boolean) => void;
  onMarketingChange: (next: boolean) => void;
  onFunctionalChange: (next: boolean) => void;
}

export function CookieConsentBanner({
  bannerRef,
  showCustomise,
  analytics,
  marketing,
  functional,
  onAcceptAll,
  onRejectAll,
  onToggleCustomise,
  onCloseCustomise,
  onSaveCustom,
  onAnalyticsChange,
  onMarketingChange,
  onFunctionalChange,
}: CookieConsentBannerProps) {
  return (
    <div ref={bannerRef} role="region" aria-labelledby="cookie-consent-title" className="fixed inset-x-0 bottom-0 z-50 border-t border-(--glass-10) bg-(--bg-surface) shadow-2xl">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-6 py-5 md:flex-row md:items-start md:justify-between">
        <div className="flex flex-1 items-start gap-3">
          <Cookie className="mt-0.5 h-5 w-5 shrink-0 text-(--brand-accent-text)" aria-hidden="true" />
          <div>
            <p id="cookie-consent-title" className="mb-1 text-sm font-semibold text-foreground">We use cookies</p>
            <p className="text-xs leading-relaxed text-muted-foreground">
              Strictly-necessary cookies keep the site working. With your consent we may also load analytics, marketing, and functional cookies. You can accept or reject non-essential cookies, or customise per category.{" "}
              <a href="/cookie-policy/" className="underline hover:text-foreground">Read our cookie policy.</a>
            </p>
          </div>
        </div>

        <div className="flex shrink-0 flex-col gap-2 md:flex-row md:items-center">
          <CookieChoiceButton onClick={onRejectAll}>Reject all</CookieChoiceButton>
          <CookieChoiceButton onClick={onAcceptAll}>Accept all</CookieChoiceButton>
          <button
            type="button"
            onClick={onToggleCustomise}
            aria-expanded={showCustomise}
            aria-controls="cookie-consent-categories"
            className="inline-flex min-h-11 items-center justify-center rounded-xl px-3 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            Customise
          </button>
        </div>
      </div>

      {showCustomise && (
        <div id="cookie-consent-categories" className="border-t border-(--glass-8)">
          <div className="mx-auto flex max-w-6xl flex-col gap-3 px-6 py-5">
            <CategoryToggle label="Essential" description="Strictly necessary for the site to function. Always on." alwaysOn />
            <CategoryToggle label="Functional" description="Remember your preferences (theme, language)." checked={functional} onChange={onFunctionalChange} />
            <CategoryToggle label="Analytics" description="Aggregate, anonymous usage data so we can improve the product." checked={analytics} onChange={onAnalyticsChange} />
            <CategoryToggle label="Marketing" description="Personalised advertising and conversion tracking." checked={marketing} onChange={onMarketingChange} />
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={onCloseCustomise} aria-label="Close customise panel" className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-xl text-muted-foreground hover:text-foreground">
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
              <button type="button" onClick={onSaveCustom} className="inline-flex min-h-11 items-center justify-center rounded-xl bg-(--brand-accent) px-4 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)">
                Save preferences
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function CookieChoiceButton({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="inline-flex min-h-11 items-center justify-center rounded-xl border border-(--glass-15) px-4 text-sm font-medium text-foreground transition-colors hover:bg-(--glass-5)">
      {children}
    </button>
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
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-(--glass-8) bg-(--bg-elevated) p-3">
      <div>
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="text-xs text-muted-foreground">{description}</p>
      </div>
      <span className="inline-flex shrink-0 items-center">
        <input
          type="checkbox"
          checked={alwaysOn ? true : Boolean(checked)}
          disabled={alwaysOn}
          onChange={alwaysOn ? undefined : (e) => onChange?.(e.target.checked)}
          aria-label={`${label} cookies`}
          className="h-4 w-4 rounded accent-(--brand-accent) disabled:opacity-50"
        />
      </span>
    </label>
  );
}
