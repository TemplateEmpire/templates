import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/config/site";
import { BRAND } from "@/lib/tokens";

/* OpenGraph / Twitter preview image for social shares. 1200×630 is the
   spec for og:image. Generated at build time so rebranding only needs a
   `SITE_CONFIG.name` change + updating lib/tokens.ts.

   Developers who want a hand-designed preview can delete this file and drop
   a `public/og-image.png` in its place — `SITE_CONFIG.og.image` in
   src/config/site.ts already points at `/og-image.png`, so layout.tsx
   metadata will fall back to that automatically. */

export const alt = `${SITE_CONFIG.name}: ${SITE_CONFIG.tagline}`;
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
        /* Solid base fill (backgroundColor) + gradient overlay
           (backgroundImage) intentionally paired — backgroundColor is the
           page bed, backgroundImage layers a radial focal glow on top.
           Keeping them as discrete longhand properties avoids the shorthand
           `background` resetting other background-* values if this style
           grows later. */
        backgroundColor: BRAND.surface.bg,
        backgroundImage: `radial-gradient(ellipse 60% 50% at 25% 35%, ${BRAND.primary.muted}, transparent 70%)`,
        fontFamily: "system-ui, -apple-system, sans-serif",
        color: BRAND.surface.fg,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            width: 56,
            height: 56,
            borderRadius: 12,
            background: BRAND.primary.accent,
            color: BRAND.primary.foreground,
            fontSize: 32,
            fontWeight: 700,
            letterSpacing: "-0.04em",
          }}
        >
          {/* Unicode-safe: `Array.from(...)` splits by grapheme code-point
              so multi-byte first characters (e.g. emoji, CJK) survive. */}
          {Array.from(SITE_CONFIG.name)[0]?.toUpperCase() ?? ""}
        </div>
        <span style={{ fontSize: 30, fontWeight: 600, letterSpacing: "-0.01em" }}>
          {SITE_CONFIG.name}
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <span
          style={{
            fontSize: 18,
            letterSpacing: "0.22em",
            textTransform: "uppercase",
            color: BRAND.primary.accent,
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
            maxWidth: 1000,
          }}
        >
          {SITE_CONFIG.description}
        </span>
      </div>
    </div>,
    size,
  );
}
