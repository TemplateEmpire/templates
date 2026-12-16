import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  const shortName = [...SITE.name].slice(0, 12).join("");
  return {
    name: SITE.name,
    short_name: shortName,
    description: SITE.description,
    start_url: "/",
    display: "standalone",
    background_color: "#070412",
    theme_color: "#070412",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
