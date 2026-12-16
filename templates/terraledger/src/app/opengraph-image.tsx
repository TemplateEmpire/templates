import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/config/site";

/* OpenGraph / Twitter preview image for social shares. 1200×630 is the
   spec for og:image. Generated at build time so rebranding only needs a
   `SITE_CONFIG.name` change + updating the BRAND palette below.

   Developers who want a hand-designed preview can delete this file and drop
   a `public/og-image.png` in its place, then set
   `metadata.openGraph.images` in layout.tsx to `/og-image.png`.

   Note: TerraLedger has no `BRAND` export in `src/lib/tokens.ts` (only EASE,
   DURATION, STAGGER, OFFSET, Z, GLOBE). The palette below is the
   Satori-compatible sRGB-hex equivalent of TerraLedger's teal-168 dark-mode
   tokens defined in globals.css. `next/og`/Satori cannot read CSS
   custom properties, so hex literals are required. Keep in sync with
   the dark-mode `--background`, `--foreground`, `--primary`, and
   `--primary-foreground` OKLCH primitives in globals.css. */

const BRAND = {
  primary: {
    /** sRGB hex matching dark-mode `--primary` = oklch(0.72 0.14 168) ≈ teal-400. */
    accent: "#3FC4A0",
    /** sRGB hex matching dark-mode `--primary-foreground` = oklch(0.215 0.059 168). */
    foreground: "#1A3329",
    /** Subtle radial-glow tint of `accent`. */
    muted: "rgba(63,196,160,0.18)",
  },
  surface: {
    /** sRGB hex matching dark-mode `--background` = `--p-ink-950` =
        oklch(0.070 0.012 160). Same value as the dark themeColor in
        layout.tsx (#050d0a). */
    bg: "#050d0a",
    /** sRGB hex matching dark-mode `--foreground` = oklch(0.969 0.025 168). */
    fg: "#EDF9F5",
  },
} as const;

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
        background: BRAND.surface.bg,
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
          {(Array.from(SITE_CONFIG.name)[0] ?? "").toUpperCase()}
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
