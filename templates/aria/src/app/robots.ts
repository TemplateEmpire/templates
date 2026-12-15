import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/site-config";

// Required for `output: "export"`, opting the route into static rendering
// at build time so it ends up in `out/robots.txt`.
export const dynamic = "force-static";

/**
 * Generates `/robots.txt` at build time from SITE_CONFIG.url so the
 * Sitemap directive automatically tracks brand rebrand without a developer
 * having to remember to edit the static file.
 */
export default function robots(): MetadataRoute.Robots {
  const base = SITE_CONFIG.url.replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/" }],
    sitemap: `${base}/sitemap.xml`,
  };
}
