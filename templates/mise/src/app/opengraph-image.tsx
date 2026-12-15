import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/lib/site-config";
import { BRAND } from "@/lib/tokens";

/* OpenGraph / Twitter preview image for social shares. 1200×630 is the
   spec for og:image. Generated at build time so rebranding only needs a
   `SITE_CONFIG.name` change + updating lib/tokens.ts.

   Developers who want a hand-designed preview can delete this file and drop
   a `public/og-image.png` in its place, then set
   `metadata.openGraph.images` in layout.tsx to `/og-image.png`. */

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
            /* Editorial serif fallback chain — Mise's display font is Lora.
               next/og can't subset our @font-face'd Lora at runtime without
               supplying the binary, so we lean on a serif system stack for
               the F&B/editorial aesthetic on the social preview card. */
            fontFamily:
              "ui-serif, Georgia, 'Times New Roman', Cambria, 'Hoefler Text', serif",
            fontSize: 84,
            fontWeight: 700,
            lineHeight: 1.05,
            letterSpacing: "-0.02em",
            maxWidth: 1000,
          }}
        >
          {SITE_CONFIG.metadata.description}
        </span>
      </div>
    </div>,
    size,
  );
}
