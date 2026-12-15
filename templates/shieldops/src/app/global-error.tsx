"use client";

/**
 * Global error boundary — renders when the root layout itself crashes.
 * Uses inline styles with hardcoded values because CSS custom properties
 * from globals.css are not available when the layout fails to render.
 *
 * If you change the brand colour, update the hex values below to match.
 */

import { AlertOctagon, RefreshCw } from "lucide-react";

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
          background: "#0a0a0f",
          color: "#f0f0ff",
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
              /* rgba(197,33,31) mirrors --p-red-500 (oklch(0.55 0.24 27)) —
                 update if you retheme --critical. Literal values required
                 here because global-error replaces the root layout and
                 CSS custom properties from globals.css are unavailable. */
              border: "1px solid rgba(197,33,31,0.22)",
              background: "rgba(197,33,31,0.09)",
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
              color: "#f0f0ff",
              marginBottom: "0.75rem",
              lineHeight: 1.2,
            }}
          >
            Application failed to load
          </h1>

          <p
            style={{
              fontSize: "0.9rem",
              color: "#9898b8",
              marginBottom: "2rem",
              lineHeight: 1.6,
            }}
          >
            A critical error prevented the page from rendering. Please try again. If the problem persists, contact support.
          </p>

          {error.digest && (
            <p style={{ fontSize: "0.75rem", color: "#6060a0", marginBottom: "1.5rem" }}>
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
              /* Matches --p-accent-400 / brand accent at hue 145° (acid green).
                 Kept as a literal hex here because global-error replaces the
                 root layout — CSS custom properties from globals.css are not
                 available. Update this if you change --p-accent-400. */
              background: "#3cda52",
              color: "#0a0a0f",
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
