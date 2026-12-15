import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/lib/site-config";
import { POSTS } from "@/lib/blog-data";

export const dynamic = "force-static";

const STATIC_ROUTES = [
  "/",
  "/about/",
  "/accessibility/",
  "/api-reference/",
  "/blog/",
  "/careers/",
  "/changelog/",
  "/community/",
  "/contact/",
  "/cookie-policy/",
  "/dmca/",
  "/do-not-sell/",
  "/docs/",
  "/forgot-password/",
  "/integrations/",
  "/login/",
  "/pricing/",
  "/privacy/",
  "/register/",
  "/security/",
  "/status/",
  "/terms/",
  "/dashboard/",
  "/dashboard/agents/",
  "/dashboard/api-keys/",
  "/dashboard/brand-voice/",
  "/dashboard/model-comparison/",
  "/dashboard/playground/",
  "/dashboard/prompt-builder/",
  "/dashboard/rag-manager/",
  "/dashboard/settings/",
  "/dashboard/team/",
  "/dashboard/usage/",
] as const;

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_CONFIG.url.replace(/\/$/, "");
  const now = new Date();

  const staticEntries = STATIC_ROUTES.map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: path === "/" ? 1 : 0.7,
  }));

  const blogEntries = POSTS.map((post) => ({
    url: `${base}/blog/${post.slug}/`,
    lastModified: now,
    changeFrequency: "monthly" as const,
    priority: 0.6,
  }));

  return [...staticEntries, ...blogEntries];
}
