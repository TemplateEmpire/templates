import type { Metadata } from "next";
import { SiteShell } from "@/components/layout/site-shell";
import { BlogPostContent } from "@/components/sections/blog-post-content";
import { blogPosts } from "@/lib/mock-data";

export function generateStaticParams() {
  return blogPosts.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);
  return {
    title: post?.title ?? "Blog Post",
    description: post?.excerpt ?? "",
    alternates: { canonical: `/blog/${slug}/` },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = blogPosts.find((p) => p.slug === slug);

  if (!post) {
    return (
      <SiteShell>
        <div className="py-20 lg:py-28 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-2xl font-bold text-(--text-primary)">
            Post not found
          </h1>
          <p className="mt-2 text-(--text-secondary)">
            The blog post you&apos;re looking for doesn&apos;t exist.
          </p>
        </div>
      </SiteShell>
    );
  }

  return (
    <SiteShell>
      <BlogPostContent post={post} />
    </SiteShell>
  );
}
