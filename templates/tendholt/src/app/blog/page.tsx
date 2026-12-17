/* DEMO_CONTENT
 * Blog listing UI consuming the demo posts in src/lib/blog-data.ts.
 * Replace the post catalogue with your own articles before publishing.
 * See CUSTOMIZATION.md for guidance.
 */
import type { Metadata } from "next";
import { BlogIndexClient } from "./blog-index-client";

export const metadata: Metadata = {
  alternates: { canonical: "/blog/" },
};

export default function BlogIndexPage() {
  return <BlogIndexClient />;
}
