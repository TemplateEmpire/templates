import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";
import { BLOG_POSTS } from "@/lib/emissions-data";

/**
 * XML sitemap for the kit. Generated at build time and served at
 * `/sitemap.xml` via Next.js's built-in `MetadataRoute.Sitemap` handler.
 *
 * Routes are grouped by changeFrequency / priority to give crawlers a useful
 * ranking signal. Customise `priority` per route when rebranding if the
 * kit's marketing emphasis changes.
 */

// Required for `output: 'export'` static export — pins the route to a single
// build-time render rather than a per-request handler.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = SITE_CONFIG.url.replace(/\/$/, "");
  const lastModified = new Date();

  const marketingRoutes = [
    { path: "/",                         priority: 1.0, changeFrequency: "weekly" as const },
    { path: "/about/",                   priority: 0.8, changeFrequency: "monthly" as const },
    { path: "/pricing/",                 priority: 0.9, changeFrequency: "weekly" as const },
    { path: "/integrations/",            priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/contact/",                 priority: 0.6, changeFrequency: "yearly" as const },
    { path: "/careers/",                 priority: 0.5, changeFrequency: "monthly" as const },
    { path: "/security/",                priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/changelog/",               priority: 0.5, changeFrequency: "weekly" as const },
    { path: "/status/",                  priority: 0.4, changeFrequency: "daily" as const },
    { path: "/docs/",                    priority: 0.6, changeFrequency: "monthly" as const },
    { path: "/features/emissions-tracking/", priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/features/offsets/",        priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/features/reporting/",      priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/features/supply-chain/",   priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/solutions/enterprise/",    priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/solutions/mid-market/",    priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/solutions/consultants/",   priority: 0.7, changeFrequency: "monthly" as const },
    { path: "/blog/",                    priority: 0.8, changeFrequency: "weekly" as const },
  ];

  const legalRoutes = [
    "/privacy/",
    "/terms/",
    "/cookie-policy/",
    "/accessibility/",
    "/dmca/",
    "/do-not-sell/",
    "/gdpr/",
  ].map((path) => ({
    path,
    priority: 0.3,
    changeFrequency: "yearly" as const,
  }));

  const blogPosts = BLOG_POSTS.map((post) => ({
    path: `/blog/${post.slug}/`,
    priority: 0.6,
    changeFrequency: "monthly" as const,
  }));

  return [...marketingRoutes, ...legalRoutes, ...blogPosts].map(
    ({ path, priority, changeFrequency }) => ({
      url: `${base}${path}`,
      lastModified,
      changeFrequency,
      priority,
    }),
  );
}
