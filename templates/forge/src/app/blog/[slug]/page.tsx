import type { Metadata } from "next";
import { SITE_CONFIG } from "@/lib/site-config";
import { BlogPostClient } from "./client";

const SLUGS = [
  "platform-v2-announcement",
  "webhook-reliability",
  "typescript-sdk-v3",
  "api-design-principles",
  "rate-limiting-done-right",
  "cli-v1",
];

const POST_TITLES: Record<string, string> = {
  "platform-v2-announcement": `Introducing ${SITE_CONFIG.name} v2: Edge-First APIs`,
  "webhook-reliability": "Designing for Reliable Webhook Delivery",
  "typescript-sdk-v3": "TypeScript SDK v3: Full Type Inference",
  "api-design-principles": "How We Think About API Design",
  "rate-limiting-done-right": "Rate Limiting Done Right with Token Buckets",
  "cli-v1": `${SITE_CONFIG.name} CLI: Deploy from Your Terminal`,
};

export function generateStaticParams() {
  return SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const title = POST_TITLES[slug] ?? "Blog";
  return {
    title,
    description: `Read "${title}" on the ${SITE_CONFIG.name} blog.`,
    alternates: { canonical: `/blog/${slug}/` },
  };
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <BlogPostClient slug={slug} />;
}
