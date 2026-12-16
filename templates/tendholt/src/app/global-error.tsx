"use client";

/**
 * Global error boundary — renders when the root layout itself crashes.
 * Uses inline styles because CSS custom properties from globals.css are
 * unavailable when the layout fails to render. All brand-coloured hex
 * literals come from `src/lib/tokens.ts BRAND` so a rebrand cascades.
 */

import { useEffect } from "react";
import { AlertOctagon, RefreshCw } from "lucide-react";
import { BRAND } from "@/lib/tokens";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

// global-error replaces the root layout — must include <html> and <body>
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    // Plug in your error tracking here (e.g. Sentry.captureException(error))
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  return (
    <html lang="en" className="dark">
      <body
        style={{
          margin: 0,
          background: BRAND.surface.bg,
          color: BRAND.surface.fg,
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
              border: `1px solid ${BRAND.status.danger}`,
              background: BRAND.status.dangerSoft,
              marginBottom: "1.5rem",
            }}
          >
            <AlertOctagon style={{ width: "2.5rem", height: "2.5rem", color: BRAND.status.danger }} />
          </div>

          <p
            style={{
              fontSize: "0.7rem",
              fontWeight: 600,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: BRAND.status.danger,
              marginBottom: "0.75rem",
            }}
          >
            Critical error
          </p>

          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              color: BRAND.surface.fg,
              marginBottom: "0.75rem",
              lineHeight: 1.2,
            }}
          >
            Application failed to load
          </h1>

          <p
            style={{
              fontSize: "0.9rem",
              color: BRAND.surface.fgMuted,
              marginBottom: "2rem",
              lineHeight: 1.6,
            }}
          >
            A critical error prevented the page from rendering. Please try again. If the problem persists, contact support.
          </p>

          {error.digest && (
            <p style={{ fontSize: "0.75rem", color: BRAND.surface.fgDim, marginBottom: "1.5rem" }}>
              Error ID:{" "}
              <code
                style={{
                  background: BRAND.surface.overlay,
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
              background: BRAND.primary.accent,
              color: BRAND.primary.foreground,
              border: "none",
              borderRadius: "0.75rem",
              padding: "0.625rem 1.25rem",
              fontSize: "0.875rem",
              fontWeight: 500,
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
