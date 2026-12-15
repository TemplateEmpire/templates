/* DEMO_CONTENT */
/*
 * All blog post content in this file is placeholder text. Before launch,
 * developers MUST replace every article title, author, date, body paragraph,
 * case-study reference, product-update claim, and metric with their own
 * substantiated editorial content. See DEMO_CONTENT.md.
 */
import type { Metadata } from "next";
import { BlogPostClient } from "./blog-post-client";
import { ALL_SLUGS, POSTS as BLOG_POSTS, type BlogPostDetail } from "@/lib/blog-data";
import { SITE_CONFIG } from "@/lib/site-config";

function titleizeSlug(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const meta = BLOG_POSTS.find((post) => post.slug === slug);
  return {
    title: meta?.title ?? titleizeSlug(slug),
    description: meta?.excerpt ?? SITE_CONFIG.metadata.description,
  };
}

function createPlaceholderPost({
  title,
  excerpt,
  category,
  date,
  readTime,
}: {
  title: string;
  excerpt: string;
  category: string;
  date: string;
  readTime: string;
}): BlogPostDetail {
  return {
    title,
    category,
    date,
    readTime,
    author: { name: `${SITE_CONFIG.name} Editorial Team`, role: "Editorial team" },
    content: [
      `## ${title}`,
      excerpt,
      "## Coming soon",
      `The full version of this post is being finalised. Check back shortly or subscribe to the ${SITE_CONFIG.name} newsletter to be notified when it ships.`,
    ],
  };
}

const POSTS: Record<string, BlogPostDetail> = Object.fromEntries(
  BLOG_POSTS.map((post) => [post.slug, createPlaceholderPost(post)]),
) as Record<string, BlogPostDetail>;

export function generateStaticParams() {
  return ALL_SLUGS.map((slug) => ({ slug }));
}

export default async function BlogPostPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const post = POSTS[slug];

  if (!post) {
    return <BlogPostClient post={{
      title: slug.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" "),
      category: "Product",
      date: "Jan 2025",
      readTime: "5 min read",
      author: { name: `${SITE_CONFIG.name} Editorial Team`, role: "Editorial team" },
      content: [
        "## Coming soon",
        `This ${SITE_CONFIG.name} article is being prepared by the editorial team.`,
        "Subscribe for product notes, engineering posts, and launch breakdowns as soon as they publish.",
      ],
    }} />;
  }

  return <BlogPostClient post={post} />;
}
