import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/lib/site-config";
import { BRAND, SURFACE } from "@/lib/tokens";

/* OpenGraph / Twitter preview image for social shares. 1200×630 is the
   spec for og:image. Generated at build time so rebranding only needs a
   `SITE_CONFIG.name` change + updating lib/tokens.ts.

   Developers who want a hand-designed preview can delete this file and
   drop a `public/og-image.png` in its place, then set
   `metadata.openGraph.images` in layout.tsx to `/og-image.png`. */

export const alt = "Developer platform: built for speed and scale";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
/* `output: "export"` requires this — Next must know the image is baked
   at build time, not generated on-demand per request. */
export const dynamic = "force-static";

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "72px",
        background: SURFACE.deep,
        backgroundImage: `radial-gradient(ellipse 60% 50% at 25% 35%, ${BRAND.ember.accentFade}, transparent 70%)`,
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: SURFACE.text,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="48"
          height="48"
          viewBox="0 0 24 24"
          fill="none"
          stroke={BRAND.ember.accent}
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <polyline points="4 17 10 11 4 5" />
          <line x1="12" y1="19" x2="20" y2="19" />
        </svg>
        <span style={{ fontSize: 28, fontWeight: 600, letterSpacing: "-0.01em" }}>{SITE_CONFIG.name}</span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <span
          style={{
            fontSize: 18,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: BRAND.ember.accent,
            fontFamily: "ui-monospace, monospace",
          }}
        >
          {SITE_CONFIG.tagline}
        </span>
        <span
          style={{
            fontSize: 84,
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            maxWidth: 900,
          }}
        >
          {SITE_CONFIG.metadata.description}
        </span>
      </div>
    </div>,
    size,
  );
}
