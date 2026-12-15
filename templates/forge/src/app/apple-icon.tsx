import { ImageResponse } from "next/og";
import { BRAND, SURFACE } from "@/lib/tokens";

/* Apple touch icon (iOS home-screen bookmark). Same glyph as
   `app/icon.tsx` but scaled up. Colours come from lib/tokens.ts —
   the single source of truth for next/og Node build contexts. */

export const size = { width: 180, height: 180 };
export const contentType = "image/png";
/* `output: "export"` requires this — Next must know the icon is baked at
   build time, not generated on-demand. */
export const dynamic = "force-static";

export default function AppleIcon() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: SURFACE.deep,
        borderRadius: 36,
      }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="120"
        height="120"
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
