"use client";

/**
 * Global error boundary — renders when the root layout itself crashes.
 * Uses inline styles with hardcoded values because CSS custom properties
 * from globals.css are not available when the layout fails to render.
 *
 * REBRAND CHECKLIST (update these literal hex values on brand change):
 *   background:   #050d0a   → approximates --background (dark) ≈ oklch(0.070 0.012 160)
 *   text primary: #e6f5ef   → approximates --foreground (dark)
 *   text muted:   #7ea79a   → approximates --muted-foreground (dark)
 *   text dim:     #5a827a   → approximates --muted-foreground at lower opacity
 *   button bg:    #0e8373   → approximates --primary ≈ oklch(0.50 0.12 168)
 *   button fg:    #ffffff   → white is the theme's primary-foreground
 *   destructive:  #f87171   → standard destructive/error red (theme-neutral)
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
          background: "#050d0a",
          color: "#e6f5ef",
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
              border: "1px solid rgba(239,68,68,0.2)",
              background: "rgba(239,68,68,0.08)",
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
              color: "#e6f5ef",
              marginBottom: "0.75rem",
              lineHeight: 1.2,
            }}
          >
            Application failed to load
          </h1>

          <p
            style={{
              fontSize: "0.9rem",
              color: "#7ea79a",
              marginBottom: "2rem",
              lineHeight: 1.6,
            }}
          >
            A critical error prevented the page from rendering. Please try again. If the problem persists, contact support.
          </p>

          {/* #7a9c91 on #050d0a ≈ 5.2:1 — passes WCAG 1.4.3. Rebrand: update to match --muted-foreground on your dark bg token */}
          {error.digest && (
            <p style={{ fontSize: "0.75rem", color: "#7a9c91", marginBottom: "1.5rem" }}>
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
              background: "#0e8373",
              color: "#ffffff",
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
