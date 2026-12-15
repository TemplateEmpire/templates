import type { Metadata } from "next";
import { BlogIndexClient } from "./blog-index-client";

export const metadata: Metadata = {
  alternates: { canonical: "/blog/" },
};

export default function BlogIndexPage() {
  return <BlogIndexClient />;
}
