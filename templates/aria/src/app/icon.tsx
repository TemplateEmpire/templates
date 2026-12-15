import { ImageResponse } from "next/og";
import { SITE_CONFIG } from "@/lib/site-config";
import { BRAND, ERROR_FALLBACK } from "@/lib/tokens";

/* Favicon: code-generated so rebranding is a `SITE_CONFIG` + `lib/tokens.ts`
   edit only; no binary `favicon.ico` to redraw. Next.js bakes this route at
   build time and emits the `<link rel="icon" …>` tag automatically, so the
   layout needs no wiring.

   Developers who want a hand-designed favicon can delete this file and drop a
   `src/app/favicon.ico` (or `icon.png`) in its place. Next picks the static
   file up the same way.

   `output: "export"` requires `dynamic = "force-static"` (mirrors
   opengraph-image.tsx) so the route is baked at build time, not generated
   on-demand per request. */
export const size = { width: 32, height: 32 };
export const contentType = "image/png";
export const dynamic = "force-static";

/* Unicode-safe first-character extraction: `slice(0, 1)` splits surrogate
   pairs (emoji, non-BMP characters) into an unpaired high surrogate that
   renders as a tofu box. Iterating with `for...of` yields whole codepoints.
   Inlined per file (matches opengraph-image.tsx) rather than shared, so each
   metadata route stays self-contained. */
function firstCodepoint(s: string): string {
  for (const c of s) return c;
  return "";
}

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        borderRadius: 6,
        background: BRAND.amber.accent,
        color: ERROR_FALLBACK.brandForeground,
        fontFamily: "system-ui, -apple-system, sans-serif",
        fontSize: 22,
        fontWeight: 700,
        letterSpacing: "-0.04em",
      }}
    >
      {firstCodepoint(SITE_CONFIG.name).toUpperCase()}
    </div>,
    size,
  );
}
