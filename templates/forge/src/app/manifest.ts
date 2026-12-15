import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/site-config";
import { SURFACE } from "@/lib/tokens";

/* Web App Manifest (PWA install metadata). File-based metadata route —
   Next.js bakes it to `/manifest.webmanifest` and emits the
   `<link rel="manifest" …>` tag automatically, so the layout needs no wiring.

   Every user-facing value derives from `SITE_CONFIG` / `lib/tokens.ts`, so a
   rebrand needs no edit here. The kit is dark-default, so `theme_color` and
   `background_color` use the dark surface from `SURFACE.deep`. (Per-mode
   address-bar tint already lives in `viewport.themeColor` in layout.tsx —
   the manifest spec only allows a single `theme_color` string, so the dark
   value is the canonical install-time colour.)

   `output: "export"` requires `dynamic = "force-static"` (mirrors icon.tsx /
   opengraph-image.tsx) so Next bakes `/manifest.webmanifest` at build time
   rather than as a request-time route handler.

   The `icons` entries point at the code-generated `icon` / `apple-icon`
   metadata routes (src/app/icon.tsx, src/app/apple-icon.tsx). Under
   `output: "export"` Next bakes those routes to EXTENSIONLESS static files
   `/icon` and `/apple-icon` (verified in the export output), so the manifest
   references those paths — `/icon.png` would 404. */
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const shortName = [...SITE_CONFIG.name].slice(0, 12).join("");

  return {
    name: SITE_CONFIG.metadata.title,
    short_name: shortName,
    description: SITE_CONFIG.metadata.description,
    start_url: "/",
    display: "standalone",
    background_color: SURFACE.deep,
    theme_color: SURFACE.deep,
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
