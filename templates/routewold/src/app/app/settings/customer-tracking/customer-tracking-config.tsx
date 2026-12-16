"use client";

/* DEMO_CONTENT
 * Customer-tracking configuration UI with placeholder fallback values
 * (e.g. "support@example.com") for when admin inputs are blank in the
 * demo. Replace with real backend persistence + the developer's actual
 * support email before production use.
 */
import { useState } from "react";
import { CheckCircle2, Copy, MapPin, Truck, Upload } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { PRESET_ACCENTS, DEFAULT_ACCENT_COLOR } from "./customer-tracking-data";

/*
 * Customer-tracking config.
 *
 * Dual-pane layout: configuration inputs on the left, live mobile-viewport
 * preview on the right. Developers rebrand the public /track/[id]/ page here
 * without touching source. All state is client-local DEMO_CONTENT; developers
 * persist by wiring the form to their own settings store.
 */

// PRESET_ACCENTS and DEFAULT_ACCENT_COLOR imported from customer-tracking-data.ts

export function CustomerTrackingConfig() {
  const [brandName, setBrandName] = useState("Iron Route Logistics");
  const [accent, setAccent] = useState(DEFAULT_ACCENT_COLOR);
  const [headerMessage, setHeaderMessage] = useState(
    "Track your delivery. We'll let you know the moment it's on the move.",
  );
  const [supportEmail, setSupportEmail] = useState("deliveries@ironroute.example");
  const [smsTemplate, setSmsTemplate] = useState(
    "Hi {{name}}, your {{brand}} delivery is out for delivery. Track live: {{url}}",
  );
  const [showDriver, setShowDriver] = useState(true);
  const [showEta, setShowEta] = useState(true);
  const [copied, setCopied] = useState(false);

  const shareUrl = `https://track.${brandName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")}.io/abc123`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      /* clipboard unavailable — silent */
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-[1fr_420px]">
      {/* ── Config form ────────────────────────────────────────────── */}
      <form
        className="space-y-8"
        onSubmit={(e) => e.preventDefault()}
        aria-label="White-label configuration"
      >
        {/* Brand */}
        <section
          aria-labelledby="brand-heading"
          className="space-y-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6"
        >
          <div>
            <h2
              id="brand-heading"
              className="font-semibold text-[var(--text-primary)]"
            >
              Brand
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
              Shown in the header of every tracking page.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="brand-name"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Company name
            </label>
            <input
              id="brand-name"
              type="text"
              value={brandName}
              onChange={(e) => setBrandName(e.target.value)}
              className="block w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--border-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--border-focus)]"
              maxLength={60}
            />
          </div>

          <div className="space-y-2">
            <div className="block text-xs font-medium text-[var(--text-secondary)]">
              Logo
            </div>
            <label
              htmlFor="brand-logo"
              className="flex min-h-24 cursor-pointer items-center justify-center gap-3 rounded-lg border-2 border-dashed border-[var(--border-default)] bg-[var(--bg-elevated)]/50 px-4 py-6 text-center transition-colors hover:border-[var(--accent)]/50 hover:bg-[var(--bg-elevated)]"
            >
              <Upload
                className="size-4 text-[var(--text-tertiary)]"
                aria-hidden="true"
              />
              <span className="text-xs text-[var(--text-secondary)]">
                Drop SVG or PNG · max 200KB · 2:1 aspect
              </span>
              <input
                id="brand-logo"
                type="file"
                accept="image/svg+xml,image/png"
                className="sr-only"
              />
            </label>
          </div>
        </section>

        {/* Accent */}
        <section
          aria-labelledby="accent-heading"
          className="space-y-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6"
        >
          <div>
            <h2
              id="accent-heading"
              className="font-semibold text-[var(--text-primary)]"
            >
              Accent colour
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
              Used for progress bars, map markers, and link text.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {PRESET_ACCENTS.map((p) => (
              <button
                key={p.hex}
                type="button"
                onClick={() => setAccent(p.hex)}
                aria-label={p.name}
                aria-pressed={accent === p.hex}
                className={`flex h-10 items-center gap-2 rounded-lg border px-3 text-xs font-medium transition-colors ${
                  accent === p.hex
                    ? "border-[var(--text-primary)] bg-[var(--bg-elevated)]"
                    : "border-[var(--border-default)] bg-[var(--bg-surface)] hover:bg-[var(--bg-elevated)]"
                }`}
              >
                <span
                  aria-hidden="true"
                  className="size-4 rounded-full ring-1 ring-black/10"
                  style={{ backgroundColor: p.hex }}
                />
                {p.name}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3">
            <label
              htmlFor="accent-hex"
              className="text-xs font-medium text-[var(--text-secondary)]"
            >
              Custom hex
            </label>
            <input
              id="accent-hex"
              type="text"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              spellCheck={false}
              className="h-10 w-28 rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 font-mono text-xs uppercase text-[var(--text-primary)] focus:border-[var(--border-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--border-focus)]"
              maxLength={7}
            />
            <input
              type="color"
              value={accent}
              onChange={(e) => setAccent(e.target.value)}
              aria-label="Pick accent colour"
              className="h-10 w-10 cursor-pointer rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] p-1"
            />
          </div>
        </section>

        {/* Messaging */}
        <section
          aria-labelledby="messaging-heading"
          className="space-y-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6"
        >
          <div>
            <h2
              id="messaging-heading"
              className="font-semibold text-[var(--text-primary)]"
            >
              Messaging
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
              Tone of voice for your customers.
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="header-message"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Header message
            </label>
            <textarea
              id="header-message"
              rows={2}
              value={headerMessage}
              onChange={(e) => setHeaderMessage(e.target.value)}
              className="block w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--border-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--border-focus)]"
              maxLength={180}
            />
            <p className="text-[11px] text-[var(--text-tertiary)]">
              {headerMessage.length}/180
            </p>
          </div>

          <div className="space-y-2">
            <label
              htmlFor="support-email"
              className="block text-xs font-medium text-[var(--text-secondary)]"
            >
              Support email
            </label>
            <input
              id="support-email"
              type="email"
              value={supportEmail}
              onChange={(e) => setSupportEmail(e.target.value)}
              className="block w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 font-mono text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--border-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--border-focus)]"
            />
          </div>

          <div className="space-y-2">
            <label
              htmlFor="sms-template"
              className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]"
            >
              <span>SMS notification template</span>
              <span className="font-mono text-[10px] text-[var(--text-tertiary)]">
                {"{{name}} · {{brand}} · {{url}}"}
              </span>
            </label>
            <textarea
              id="sms-template"
              rows={2}
              value={smsTemplate}
              onChange={(e) => setSmsTemplate(e.target.value)}
              className="block w-full rounded-lg border border-[var(--border-default)] bg-[var(--bg-elevated)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-tertiary)] focus:border-[var(--border-focus)] focus:outline-none focus:ring-1 focus:ring-[var(--border-focus)]"
              maxLength={320}
            />
          </div>
        </section>

        {/* Visibility toggles */}
        <section
          aria-labelledby="visibility-heading"
          className="space-y-4 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6"
        >
          <div>
            <h2
              id="visibility-heading"
              className="font-semibold text-[var(--text-primary)]"
            >
              Visibility
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
              Control what customers see on the tracking page.
            </p>
          </div>

          <ToggleRow
            id="toggle-driver"
            label="Show driver name + photo"
            description="Customers see first name and avatar, never phone number."
            checked={showDriver}
            onChange={setShowDriver}
          />
          <ToggleRow
            id="toggle-eta"
            label="Show estimated arrival window"
            description="±5-minute window based on live route progress."
            checked={showEta}
            onChange={setShowEta}
          />
        </section>

        {/* Share URL */}
        <section
          aria-labelledby="share-heading"
          className="space-y-3 rounded-2xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6"
        >
          <div>
            <h2
              id="share-heading"
              className="font-semibold text-[var(--text-primary)]"
            >
              Public URL pattern
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">
              Sample tracking link: used in SMS and email templates.
            </p>
          </div>
          <div className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-2">
            <code className="flex-1 truncate px-2 font-mono text-xs text-[var(--text-secondary)]">
              {shareUrl}
            </code>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopy}
              aria-live="polite"
            >
              {copied ? (
                <>
                  <CheckCircle2 className="size-3.5" aria-hidden="true" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="size-3.5" aria-hidden="true" />
                  Copy
                </>
              )}
            </Button>
          </div>
        </section>

        <div className="flex flex-wrap gap-2">
          <Button type="submit">Save changes</Button>
          <Button type="reset" variant="outline">
            Reset to defaults
          </Button>
        </div>
      </form>

      {/* ── Live preview ───────────────────────────────────────────── */}
      <aside aria-label="Tracking page preview" className="lg:sticky lg:top-24 lg:self-start">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-xs font-medium text-[var(--text-secondary)]">
            Live preview
          </span>
          <Badge variant="outline">Mobile · 375px</Badge>
        </div>
        <TrackingPreview
          brandName={brandName}
          accent={accent}
          headerMessage={headerMessage}
          supportEmail={supportEmail}
          showDriver={showDriver}
          showEta={showEta}
        />
      </aside>
    </div>
  );
}

/* ── Toggle row ──────────────────────────────────────────────────── */
interface ToggleRowProps {
  id: string;
  label: string;
  description: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}

function ToggleRow({ id, label, description, checked, onChange }: ToggleRowProps) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <label
          htmlFor={id}
          className="block text-sm font-medium text-[var(--text-primary)]"
        >
          {label}
        </label>
        <p className="mt-0.5 text-xs text-[var(--text-tertiary)]">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        id={id}
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 flex-shrink-0 items-center rounded-full border border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--border-focus)] ${
          checked ? "bg-[var(--accent)]" : "bg-[var(--bg-elevated)] border-[var(--border-default)]"
        }`}
      >
        <span
          aria-hidden="true"
          className={`inline-block size-4 transform rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

/* ── Mobile tracking preview ─────────────────────────────────────── */
interface PreviewProps {
  brandName: string;
  accent: string;
  headerMessage: string;
  supportEmail: string;
  showDriver: boolean;
  showEta: boolean;
}

function TrackingPreview({
  brandName,
  accent,
  headerMessage,
  supportEmail,
  showDriver,
  showEta,
}: PreviewProps) {
  return (
    <div
      className="mx-auto w-full max-w-[375px] overflow-hidden rounded-[2rem] border border-[var(--border-default)] bg-[var(--bg-deep)] shadow-2xl"
      style={{ aspectRatio: "9/16" }}
    >
      <div className="flex h-full flex-col">
        {/* Preview header */}
        <header
          className="space-y-1 border-b border-[var(--border-subtle)] px-5 pb-4 pt-8"
          style={{ backgroundColor: "var(--bg-surface)" }}
        >
          <div className="flex items-center justify-between">
            <span
              className="truncate text-sm font-bold tracking-tight text-[var(--text-primary)]"
              style={{ maxWidth: "70%" }}
            >
              {brandName || "Your brand"}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.08em] text-[var(--text-tertiary)]">
              <span
                aria-hidden="true"
                className="size-1.5 animate-pulse rounded-full"
                style={{ backgroundColor: accent }}
              />
              Live
            </span>
          </div>
          <p className="text-[11px] leading-snug text-[var(--text-secondary)]">
            {headerMessage || "-"}
          </p>
        </header>

        {/* Map placeholder */}
        <div className="relative flex-1 overflow-hidden bg-[var(--bg-elevated)]">
          <div
            className="absolute inset-0 opacity-30"
            style={{
              background:
                "repeating-linear-gradient(0deg, var(--border-subtle) 0 1px, transparent 1px 28px), repeating-linear-gradient(90deg, var(--border-subtle) 0 1px, transparent 1px 28px)",
            }}
          />
          {/* Route path */}
          <svg
            className="absolute inset-0 h-full w-full"
            viewBox="0 0 200 240"
            aria-hidden="true"
          >
            <path
              d="M 30 200 Q 70 150 90 130 T 170 50"
              fill="none"
              stroke={accent}
              strokeWidth={2.5}
              strokeLinecap="round"
              strokeDasharray="4 4"
            />
          </svg>
          {/* Destination pin */}
          <MapPin
            className="absolute size-5 text-[var(--text-primary)]"
            style={{ right: "14%", top: "18%" }}
            aria-hidden="true"
          />
          {/* Vehicle marker */}
          <div
            className="absolute flex size-8 items-center justify-center rounded-full shadow-lg"
            style={{
              left: "28%",
              top: "48%",
              backgroundColor: accent,
              boxShadow: `0 0 0 4px ${accent}33`,
            }}
            aria-hidden="true"
          >
            <Truck className="size-4 text-[var(--bg-deep)]" />
          </div>
        </div>

        {/* Driver + ETA card */}
        <div className="space-y-3 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4">
          {showEta && (
            <div>
              <div className="flex items-baseline justify-between">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-tertiary)]">
                  Arriving
                </span>
                <span className="font-mono text-[11px] text-[var(--text-tertiary)]">
                  2.4 km
                </span>
              </div>
              <p
                className="mt-0.5 text-lg font-bold text-[var(--text-primary)]"
                style={{ fontSize: "1.35rem" }}
              >
                14:32 – 14:42
              </p>
              <div className="mt-2">
                <Progress value={68} />
              </div>
            </div>
          )}

          {showDriver && (
            <div className="flex items-center gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-elevated)] p-3">
              <div
                className="flex size-9 items-center justify-center rounded-full text-xs font-bold text-[var(--text-primary)]"
                style={{ backgroundColor: `${accent}33` }}
                aria-hidden="true"
              >
                MS
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold text-[var(--text-primary)]">
                  Mateo
                </p>
                <p className="text-[11px] text-[var(--text-tertiary)]">
                  ★ 4.9 · DEL-00824
                </p>
              </div>
            </div>
          )}

          <p className="truncate pt-1 text-center font-mono text-[10px] text-[var(--text-tertiary)]">
            Support: {supportEmail || "support@example.com"}
          </p>
        </div>
      </div>
    </div>
  );
}
