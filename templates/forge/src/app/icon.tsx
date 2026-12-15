import { ImageResponse } from "next/og";
import { BRAND, SURFACE } from "@/lib/tokens";

/* Next.js App Router dynamic favicon. Rendered at build time for static
   export — Next produces `out/icon-<hash>.png` + a `<link rel="icon">` tag
   in every page's `<head>`. Developers who want a hand-designed PNG can
   replace this file with a `public/favicon.ico` (Next prefers
   app/icon.tsx if both exist).

   Colours come from lib/tokens.ts — the single source of truth for
   contexts that cannot read CSS custom properties (next/og Node build). */

export const size = { width: 32, height: 32 };
export const contentType = "image/png";
/* `output: "export"` requires this — Next must know the icon is baked at
   build time, not generated on-demand. */
export const dynamic = "force-static";

export default function Icon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: SURFACE.deep,
        borderRadius: 6,
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="22"
        height="22"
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
    </div>,
    size,
  );
}
