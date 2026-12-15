"use client";

/**
 * Global error boundary: renders when the root layout itself crashes.
 * Uses inline styles with hardcoded values because CSS custom properties
 * from globals.css are not available when the layout fails to render.
 *
 * Fallback palette below mirrors `ERROR_FALLBACK` in src/lib/tokens.ts,
 * including `BRAND.amber.accent`. It cannot be imported here because this
 * boundary must still render when module resolution fails at the root layout.
 */

import { useEffect } from "react";
import { AlertOctagon, RefreshCw } from "lucide-react";

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const ERROR_FALLBACK = {
  background: "#020201",
  text: "#f8f6f1",
  textMuted: "#a7a29a",
  textSubtle: "#746f66",
  codeBackground: "rgba(248,246,241,0.08)",
  brandAccent: "#D4A055",
  brandForeground: "#1f1308",
  severityError: "#e65f5f",
  severityErrorBorder: "rgba(230,95,95,0.24)",
  severityErrorSurface: "rgba(230,95,95,0.10)",
} as const;

// global-error replaces the root layout, so it must include <html> and <body>
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    // In dev, surface the error in the console so developers can see why the root
    // layout failed. In production, wire this effect to your error tracker,
    // e.g. `Sentry.captureException(error)`, in your own error-boundary file.
    if (process.env.NODE_ENV === "development") console.error(error);
  }, [error]);

  return (
    <html lang="en" className="dark">
      <body
        style={{
          margin: 0,
          background: ERROR_FALLBACK.background,
          color: ERROR_FALLBACK.text,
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
              border: `1px solid ${ERROR_FALLBACK.severityErrorBorder}`,
              background: ERROR_FALLBACK.severityErrorSurface,
              marginBottom: "1.5rem",
            }}
          >
            <AlertOctagon style={{ width: "2.5rem", height: "2.5rem", color: ERROR_FALLBACK.severityError }} />
          </div>

          <p
            style={{
              fontSize: "0.7rem",
              fontWeight: 600,
              letterSpacing: "0.12em",
              textTransform: "uppercase",
              color: ERROR_FALLBACK.severityError,
              marginBottom: "0.75rem",
            }}
          >
            Critical error
          </p>

          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 700,
              color: ERROR_FALLBACK.text,
              marginBottom: "0.75rem",
              lineHeight: 1.2,
            }}
          >
            Application failed to load
          </h1>

          <p
            style={{
              fontSize: "0.9rem",
              color: ERROR_FALLBACK.textMuted,
              marginBottom: "2rem",
              lineHeight: 1.6,
            }}
          >
            A critical error prevented the page from rendering. Please try again. If the problem persists, contact support.
          </p>

          {error.digest && (
            <p style={{ fontSize: "0.75rem", color: ERROR_FALLBACK.textSubtle, marginBottom: "1.5rem" }}>
              Error ID:{" "}
              <code
                style={{
                  background: ERROR_FALLBACK.codeBackground,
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
              background: ERROR_FALLBACK.brandAccent,
              color: ERROR_FALLBACK.brandForeground,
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
