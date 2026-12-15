import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/lib/site-config";
import { BRAND, VIEWPORT_THEME } from "@/lib/tokens";

/* Apple touch icon (home-screen icon for iOS). Code-generated so rebranding
   is a `SITE_CONFIG` + `lib/tokens.ts` edit only. Next.js bakes this route at
   build time and emits the `<link rel="apple-touch-icon" …>` tag
   automatically, so the layout needs no wiring.

   180×180 is the size iOS requests for high-DPI home-screen icons. Unlike the
   browser favicon, Apple does not apply rounded-corner masking that benefits
   from transparency, so the tile fills edge-to-edge with the brand accent and
   a centred monogram.

   `output: "export"` requires `dynamic = "force-static"` (mirrors
   opengraph-image.tsx) so the route is baked at build time, not generated
   on-demand per request. */
export const size = { width: 180, height: 180 };
export const contentType = "image/png";
export const dynamic = "force-static";

/* Unicode-safe first-character extraction. See icon.tsx for the rationale.
   Inlined per file (matches opengraph-image.tsx) so each metadata route stays
   self-contained. */
function firstCodepoint(s: string): string {
  for (const c of s) return c;
  return "";
}

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: VIEWPORT_THEME.dark,
        backgroundImage: `radial-gradient(ellipse 80% 70% at 50% 35%, ${BRAND.amber.muted}, transparent 75%)`,
        color: BRAND.amber.accent,
        fontFamily: "system-ui, -apple-system, sans-serif",
        fontSize: 110,
        fontWeight: 700,
        letterSpacing: "-0.04em",
      }}
    >
      {firstCodepoint(SITE_CONFIG.name).toUpperCase()}
    </div>,
    size,
  );
}
