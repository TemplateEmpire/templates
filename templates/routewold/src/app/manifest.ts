import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const shortName = [...SITE_CONFIG.name].slice(0, 12).join("");
  return {
    name: SITE_CONFIG.name,
    short_name: shortName,
    description: SITE_CONFIG.description,
    start_url: "/",
    display: "standalone",
    background_color: "#070412",
    theme_color: "#070412",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
