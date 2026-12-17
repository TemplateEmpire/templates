import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const shortName = [...SITE_CONFIG.name].slice(0, 12).join("");
  return {
    name: SITE_CONFIG.name,
    short_name: shortName,
    description: SITE_CONFIG.tagline,
    start_url: "/",
    display: "standalone",
    background_color: "#0d0b0b",
    theme_color: "#0d0b0b",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
