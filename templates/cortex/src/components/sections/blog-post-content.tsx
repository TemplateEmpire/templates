import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { BlogPost } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";

interface BlogPostContentProps {
  post: BlogPost;
}

const PLACEHOLDER_PARAGRAPHS = [
  "Modern AI systems are moving rapidly from single-model inference to multi-agent architectures. In these systems, agents coordinate, delegate, and make decisions autonomously, which brings both enormous capability and enormous risk.",
  "The key challenge isn't building agents that work. It's building agents you can trust. That requires observability at every layer: reasoning traces that show you exactly why an agent made a decision, approval gates that let humans intervene at critical moments, and audit logs that satisfy compliance requirements.",
  "At Cortex, we've observed three common failure patterns in production agent systems. First, hallucination cascades, where one agent's bad output feeds into another's context, amplifying errors exponentially. Second, silent tool failures, where an agent's tool call fails but the agent proceeds as if it succeeded. Third, context overflow, where agents accumulate so much context that their decisions degrade.",
  "The solution isn't to remove agent autonomy. It's to instrument it. Every tool call should be logged. Every reasoning step should be inspectable. Every high-stakes action should require human approval. This is what we mean by governed AI.",
  "If you're building multi-agent systems, start with governance from day one. It's far easier to instrument agents during development than to retrofit observability into a production system. The trace logs you capture today will save you weeks of debugging tomorrow.",
];

export function BlogPostContent({ post }: BlogPostContentProps) {
  return (
    <article className="py-20 lg:py-28 max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="animate-fade-up">
        <Link
          href="/blog/"
          className="inline-flex items-center gap-1.5 text-sm text-(--text-secondary) hover:text-(--brand-violet) transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" aria-hidden="true" />
          Back to blog
        </Link>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {post.tags.map((tag) => (
            <Badge key={tag} variant="default">
              {tag}
            </Badge>
          ))}
        </div>

        <h1 className="text-[clamp(2rem,4vw,3rem)] font-bold tracking-tight text-(--text-primary) leading-tight">
          {post.title}
        </h1>

        <div className="mt-4 flex items-center gap-4 text-sm text-(--text-tertiary)">
          <span className="font-semibold text-(--text-secondary)">
            {post.author}
          </span>
          <span>·</span>
          <span>{post.authorRole}</span>
          <span>·</span>
          <time dateTime={post.date}>
            {new Date(post.date).toLocaleDateString("en-US", {
              year: "numeric",
              month: "long",
              day: "numeric",
              timeZone: "UTC",
            })}
          </time>
          <span>·</span>
          <span>{post.readTime} min read</span>
        </div>

        <div className="mt-8 border-t border-(--border-default) pt-8 flex flex-col gap-5">
          <p className="text-base text-(--text-secondary) leading-relaxed font-medium">
            {post.excerpt}
          </p>
          {PLACEHOLDER_PARAGRAPHS.map((text, i) => (
            <p
              key={i}
              className="text-sm text-(--text-secondary) leading-relaxed"
            >
              {text}
            </p>
          ))}
        </div>
      </div>
    </article>
  );
}
