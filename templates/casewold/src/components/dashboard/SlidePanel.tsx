/* Reusable slide-in detail / edit / create panel.
 * Used by MatterPanel, InvoicePanel, ContactPanel, TimeEntryPanel, EventPanel.
 */
"use client";

import { useEffect, useRef } from "react";
import { X } from "lucide-react";

interface SlidePanelProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  children: React.ReactNode;
  footer?: React.ReactNode;
  ariaLabel?: string;
}

const FOCUSABLE_SELECTOR =
  'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function SlidePanel({
  open,
  onClose,
  title,
  subtitle,
  icon,
  children,
  footer,
  ariaLabel,
}: SlidePanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    if (open) document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  /* Focus trap — keeps Tab/Shift+Tab inside the dialog when open */
  useEffect(() => {
    if (!open || !panelRef.current) return;
    const panel = panelRef.current;
    const focusables = () => Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
    focusables()[0]?.focus();
    const onTab = (e: KeyboardEvent) => {
      if (e.key !== "Tab") return;
      const els = focusables();
      if (!els.length) return;
      const first = els[0]!;
      const last = els[els.length - 1]!;
      if (e.shiftKey) {
        if (document.activeElement === first) { e.preventDefault(); last.focus(); }
      } else {
        if (document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    document.addEventListener("keydown", onTab);
    return () => document.removeEventListener("keydown", onTab);
  }, [open]);

  return (
    <>
      {/* Backdrop */}
      <div
        className={`fixed inset-0 z-40 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/*
       * Clipping wrapper — fixed at viewport edges with overflow-hidden,
       * prevents off-screen panel from causing phantom horizontal/vertical
       * scroll on mobile (overflow-hidden on ancestors doesn't clip fixed
       * descendants, so the wrapper here uses absolute children instead).
       *
       * Mobile: panel is a bottom-anchored card with margin and rounded
       * corners. It auto-sizes to its content (up to max-height) so the
       * Cancel/Save footer sits right below the form, not at the bottom
       * of the viewport.
       *
       * Desktop (sm+): full-height side panel sliding in from the right.
       */}
      <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden">
        <div
          ref={panelRef}
          role="dialog"
          aria-modal="true"
          aria-label={ariaLabel ?? title}
          className={`absolute flex flex-col bg-(--bg-surface) transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]
            left-3 right-3 top-1/2 -translate-y-1/2 max-h-[calc(100dvh-1.5rem)] rounded-2xl border border-tint/8
            sm:inset-y-0 sm:left-auto sm:right-0 sm:translate-y-0 sm:max-h-none sm:rounded-none sm:border-0 sm:w-full sm:max-w-lg
            ${open
              ? "pointer-events-auto shadow-2xl opacity-100 scale-100 sm:translate-x-0"
              : "pointer-events-none opacity-0 scale-95 sm:opacity-100 sm:scale-100 sm:translate-x-full"
            }`}
        >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-tint/8 px-4 py-3 sm:px-6 sm:py-4">
          <div className="flex items-center gap-3">
            {icon && (
              <div
                className="flex h-8 w-8 items-center justify-center rounded-lg text-(--on-accent)"
                style={{ background: "var(--brand-accent)", opacity: 0.9 }}
                aria-hidden="true"
              >
                {icon}
              </div>
            )}
            <div>
              <h2 className="text-sm font-semibold text-(--text-primary)">{title}</h2>
              {subtitle && <p className="text-[10px] text-(--text-tertiary)">{subtitle}</p>}
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-(--text-tertiary) transition-colors hover:bg-tint/8 hover:text-(--text-primary)"
            aria-label="Close panel"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body — content-height on mobile (panel auto-sizes), flex-1 on desktop */}
        <div className="min-h-0 overflow-y-auto px-4 py-3 sm:flex-1 sm:px-6 sm:py-5">{children}</div>

        {/* Footer */}
        {footer && (
          <div className="flex items-center justify-end gap-3 border-t border-tint/8 px-4 py-3 sm:px-6 sm:py-4">
            {footer}
          </div>
        )}
        </div>
      </div>
    </>
  );
}

// ─── Field helpers ──────────────────────────────────────────────────────────

export function PanelField({
  label,
  icon,
  error,
  children,
}: {
  label: string;
  icon?: React.ReactNode;
  error?: string;
  children: React.ReactNode;
}) {
  /* Wrap the entire field — label text + input + error — in a single <label>
   * element for implicit programmatic association. Works without needing
   * matching id/htmlFor pairs and clicks on the label text/icon focus the
   * inner input automatically. */
  return (
    <label className="flex flex-col gap-1.5">
      <span className="flex items-center gap-1.5 text-xs font-medium text-(--text-secondary)">
        {icon && <span className="text-(--text-tertiary)">{icon}</span>}
        {label}
      </span>
      {children}
      {error && <p className="text-[11px] text-[var(--severity-error)]">{error}</p>}
    </label>
  );
}

export function panelInputCls(hasError = false) {
  return `h-9 w-full rounded-lg border px-3 text-sm bg-(--bg-elevated) text-(--text-primary) placeholder:text-(--text-tertiary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent) transition-colors ${
    hasError ? "border-[var(--severity-error)]" : "border-tint/10 hover:border-tint/20"
  }`;
}

export function panelSelectCls() {
  return "h-9 w-full rounded-lg border border-tint/10 px-3 text-sm bg-(--bg-elevated) text-(--text-primary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent) hover:border-tint/20 transition-colors";
}

export function panelTextareaCls(hasError = false) {
  return `min-h-[80px] w-full rounded-lg border px-3 py-2 text-sm bg-(--bg-elevated) text-(--text-primary) placeholder:text-(--text-tertiary) focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--brand-accent) transition-colors resize-y ${
    hasError ? "border-[var(--severity-error)]" : "border-tint/10 hover:border-tint/20"
  }`;
}
