import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { BRAND } from "@/lib/tokens";

/* Web App Manifest (PWA install metadata). File-based metadata route —
   Next.js bakes it to `/manifest.webmanifest` and emits the
   `<link rel="manifest" …>` tag automatically.

   `output: "export"` requires `dynamic = "force-static"` so Next bakes
   `/manifest.webmanifest` at build time rather than as a request-time handler.

   The `icons` entry points at the static icon.svg — the kit ships a vector
   favicon rather than a code-generated png icon route. SVG is supported in
   all modern browsers for PWA manifests. */
export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const shortName = [...SITE_CONFIG.name].slice(0, 12).join("");

  return {
    name: `${SITE_CONFIG.name}: Enterprise Cybersecurity Platform`,
    short_name: shortName,
    description: SITE_CONFIG.description,
    start_url: "/",
    display: "standalone",
    background_color: BRAND.surface.bg,
    theme_color: BRAND.surface.bg,
    icons: [
      {
        src: "/icon.svg",
        type: "image/svg+xml",
        sizes: "any",
      },
    ],
  };
}
