"use client";

/**
 * Global error boundary — renders when the root layout itself crashes.
 * Uses inline styles with hardcoded values because CSS custom properties
 * from globals.css are not available when the layout fails to render.
 *
 * Palette mirrors the Motif brand (terracotta `oklch(0.68 0.14 50)` on
 * near-black violet ink hue 280°) so a crash page still reads as the
 * same site. Rebrand these four constants if you change the kit's
 * brand colour — they're the only rebrand-surface here that CSS vars
 * can't reach (the root layout hasn't loaded globals.css yet).
 */

import { AlertOctagon, RefreshCw } from "lucide-react";

// Rebrand these four hex values if you change the kit's brand colour.
// inline brand constants are intentional here — CSS vars from
// globals.css are unavailable when the root layout itself has crashed.
const BG_DEEP = "#0a0a0f";              // Near-black violet ink
const TEXT_PRIMARY = "#fafafa";         // near-white
const BRAND_ACCENT = "#CC7A49";         // Terracotta (sRGB of oklch(0.68 0.14 50))
const BRAND_ACCENT_INK = "#0a0a0f";     // Foreground on the terracotta CTA

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// global-error replaces the root layout — must include <html> and <body>
export default function GlobalError({ error, reset }: GlobalErrorProps) {

  return (
    <html lang="en" className="dark">
      <body
        style={{
          margin: 0,
          background: BG_DEEP,
          color: TEXT_PRIMARY,
          fontFamily: "system-ui, -apple-system, sans-serif",
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          padding: "1.5rem",
          textAlign: "center",
        }}
      >
        <div style={{ maxWidth: "480px", width: "100%" }}>
          {/* Icon */}
          <div
            style={{
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              width: "5rem",
              height: "5rem",
              borderRadius: "1.5rem",
              border: "1px solid rgba(248,113,113,0.22)",
              background: "rgba(248,113,113,0.08)",
              marginBottom: "1.5rem",
            }}
          >
            <AlertOctagon style={{ width: "2.5rem", height: "2.5rem", color: "#f87171" }} />
          </div>

          <p
            style={{
              fontSize: "0.7rem",
              fontWeight: 600,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: "#f87171",
              marginBottom: "0.75rem",
            }}
          >
            Critical error
          </p>

          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              color: TEXT_PRIMARY,
              marginBottom: "0.75rem",
              lineHeight: 1.2,
            }}
          >
            Application failed to load
          </h1>

          <p
            style={{
              fontSize: "0.9rem",
              color: "#a1a1aa",
              marginBottom: "2rem",
              lineHeight: 1.6,
            }}
          >
            A critical error prevented the page from rendering. Please try again. If the problem persists, contact support.
          </p>

          {error.digest && (
            <p style={{ fontSize: "0.75rem", color: "#71717a", marginBottom: "1.5rem" }}>
              Error ID:{" "}
              <code
                style={{
                  background: "rgba(255,255,255,0.06)",
                  padding: "0.1em 0.4em",
                  borderRadius: "0.3em",
                  fontFamily: "monospace",
                }}
              >
                {error.digest}
              </code>
            </p>
          )}

          <button
            type="button"
            onClick={reset}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "0.5rem",
              background: BRAND_ACCENT,
              color: BRAND_ACCENT_INK,
              border: "none",
              borderRadius: "0.75rem",
              padding: "0.625rem 1.25rem",
              fontSize: "0.875rem",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            <RefreshCw style={{ width: "1rem", height: "1rem" }} />
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
