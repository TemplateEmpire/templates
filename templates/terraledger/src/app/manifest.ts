import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";

/* Web App Manifest (PWA install metadata). File-based metadata route —
   Next.js bakes it to `/manifest.webmanifest` automatically.

   `output: "export"` requires `dynamic = "force-static"` so Next bakes
   `/manifest.webmanifest` at build time.

   Dark background matches the viewport themeColor in layout.tsx (#050d0a). */
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const shortName = [...SITE_CONFIG.name].slice(0, 12).join("");

  return {
    name: `${SITE_CONFIG.name}: ${SITE_CONFIG.tagline}`,
    short_name: shortName,
    description: SITE_CONFIG.description,
    start_url: "/",
    display: "standalone",
    background_color: "#050d0a",
    theme_color: "#050d0a",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "48x48",
        type: "image/x-icon",
      },
    ],
  };
}
