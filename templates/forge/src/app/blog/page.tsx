import type { Metadata } from "next";
import { BlogIndexClient } from "./client";

export const metadata: Metadata = {
  alternates: { canonical: "/blog/" },
};

export default function BlogPage() {
  return <BlogIndexClient />;
}
