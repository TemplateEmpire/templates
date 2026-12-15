import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { notFound } from "next/navigation";
import { SITE_CONFIG } from "@/config/site";

const POSTS = [
  { slug: "how-we-built-ember", title: `How We Built ${SITE_CONFIG.name} in 90 Days`, excerpt: `A behind-the-scenes look at how our small team built and shipped ${SITE_CONFIG.name} using our own platform, from idea to launch in just 90 days.`, date: "Mar 1, 2026", category: "Engineering", readTime: "8 min read", author: "Sarah Whitmore", authorRole: "CEO & Co-founder" },
  { slug: "startup-velocity-framework", title: "The Startup Velocity Framework", excerpt: "Speed is a feature. Learn the framework we use internally to prioritize ruthlessly and ship continuously without sacrificing quality.", date: "Feb 20, 2026", category: "Product", readTime: "5 min read", author: "Daniel Park", authorRole: "CTO & Co-founder" },
  { slug: "designing-for-speed", title: "Designing for Speed Without Sacrificing Beauty", excerpt: `How we approach UI design at ${SITE_CONFIG.name}, balancing aesthetics with performance to create interfaces that feel instant.`, date: "Feb 10, 2026", category: "Design", readTime: "6 min read", author: "Marcus Reid", authorRole: "Head of Design" },
  { slug: "startup-velocity-benchmarks", title: "Launching the Startup Velocity Benchmarks", excerpt: "Today we're sharing the operating benchmarks we use to help startups understand where workflow friction hides.", date: "Jan 25, 2026", category: "Company", readTime: "3 min read", author: "Sarah Whitmore", authorRole: "CEO & Co-founder" },
  { slug: "api-first-architecture", title: "Why API-First is the Only Way to Build", excerpt: `We built ${SITE_CONFIG.name} API-first from day one. Here's why that decision has paid off enormously and how you can apply the same approach.`, date: "Jan 15, 2026", category: "Engineering", readTime: "7 min read", author: "James Holloway", authorRole: "Head of Engineering" },
  { slug: "customer-obsession", title: "Customer Obsession Isn't a Buzzword", excerpt: "The actual practices we use to stay close to customers, from weekly user interviews to our public changelog and roadmap.", date: "Jan 5, 2026", category: "Company", readTime: "4 min read", author: "Priya Nair", authorRole: "VP Product" },
];

export function generateStaticParams() {
  return POSTS.map((post) => ({ slug: post.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const post = POSTS.find((p) => p.slug === slug);
  if (!post) return { title: "Article not found" };
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}/` },
  };
}

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const post = POSTS.find((p) => p.slug === slug);
  if (!post) notFound();

  return (
    <>
      <Navbar />
      <main id="main-content" className="py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* Article content */}
            <article className="lg:col-span-2">
              <div className="mb-6">
                <Badge variant="default" className="mb-4">{post.category}</Badge>
                <h1 className="font-display font-extrabold text-4xl lg:text-5xl text-(--fg) tracking-tight leading-tight mb-4">
                  {post.title}
                </h1>
                <div className="flex items-center gap-4 text-sm text-(--muted-fg)">
                  <span>{post.author}</span>
                  <span>·</span>
                  <span>{post.date}</span>
                  <span>·</span>
                  <span>{post.readTime}</span>
                </div>
              </div>

              {/* Article body */}
              <div className="prose max-w-none">
                <p className="text-lg text-(--muted-fg) leading-relaxed mb-6">{post.excerpt}</p>

                <h2 id="the-beginning" className="font-display font-bold text-2xl text-(--fg) mt-8 mb-4">The Beginning</h2>
                <p className="text-(--muted-fg) leading-relaxed mb-4">
                  Every great product starts with a frustration. For us at {SITE_CONFIG.name}, it was watching our previous startup spend more time on tooling and infrastructure than on the actual product. We were context-switching between a dozen different tools, analytics here, integrations there, automations somewhere else. It was chaos.
                </p>
                <p className="text-(--muted-fg) leading-relaxed mb-4">
                  We asked ourselves: what if all of this lived in one place? What if the platform itself was designed around the way startups actually work, fast, iterative, and obsessed with shipping?
                </p>

                <h2 id="the-build" className="font-display font-bold text-2xl text-(--fg) mt-8 mb-4">The Build</h2>
                <p className="text-(--muted-fg) leading-relaxed mb-4">
                  We started with the analytics layer because it was the hardest part. Real-time data at scale requires careful architecture, and we knew getting it right would set the foundation for everything else. After three weeks of building, we had a working prototype that we immediately started using ourselves.
                </p>
                <blockquote className="border-l-4 border-(--primary) pl-6 my-6 italic text-(--muted-fg)">
                  &ldquo;Eating your own dog food is the fastest way to find product-market fit. We were our own first customer from day one.&rdquo;
                </blockquote>
                <p className="text-(--muted-fg) leading-relaxed mb-4">
                  The integrations layer came next. We built a unified API that could connect to any third-party service, and then wrapped it in a beautiful no-code interface so non-technical team members could set up workflows without writing a line of code.
                </p>

                <h2 id="the-launch" className="font-display font-bold text-2xl text-(--fg) mt-8 mb-4">The Launch</h2>
                <p className="text-(--muted-fg) leading-relaxed mb-4">
                  We launched the public beta in December 2025. Within 24 hours, we had 500 signups. Within a week, we had our first paying customers. The response was overwhelming: people were tired of stitching together disparate tools, and they were ready for something better.
                </p>
                <pre className="bg-(--surface-2) text-(--severity-success) rounded-xl p-4 text-sm overflow-x-auto my-6">
                  <code>{`$ npm install @ember/sdk

import { ${SITE_CONFIG.name} } from '@ember/sdk';

const ember = new ${SITE_CONFIG.name}({ apiKey: process.env.EMBER_API_KEY });

// Track an event
await ember.track('user_signup', { userId, plan: 'growth' });`}</code>
                </pre>
                <p className="text-(--muted-fg) leading-relaxed mb-4">
                  We&apos;re just getting started. The roadmap is packed with features our customers are asking for, and we&apos;re shipping every week. That&apos;s the beauty of building a product on your own platform: you never lose touch with what it means to ship fast.
                </p>
              </div>

              {/* Author bio */}
              <div className="mt-10 pt-8 border-t border-(--border) flex items-start gap-4">
                <div className="w-14 h-14 rounded-full bg-(--primary) flex items-center justify-center text-(--primary-fg) font-bold text-lg shrink-0">
                  {post.author.split(" ").map((n) => n[0]).join("")}
                </div>
                <div>
                  <p className="font-semibold text-(--fg)">{post.author}</p>
                  <p className="text-sm text-(--muted-fg) mb-2">{post.authorRole}</p>
                  <p className="text-sm text-(--muted-fg) leading-relaxed">
                    Building {SITE_CONFIG.name} to help startups ship faster. Previously founded two startups, obsessed with developer experience.
                  </p>
                </div>
              </div>
            </article>

            {/* Sidebar */}
            <aside className="space-y-8">
              {/* Table of Contents */}
              <div className="rounded-xl bg-(--muted) p-5 border border-(--border)">
                <h3 className="font-semibold text-sm text-(--fg) mb-3">On this page</h3>
                <nav>
                  <ul className="space-y-2">
                    {[
                      ["The Beginning", "#the-beginning"],
                      ["The Build", "#the-build"],
                      ["The Launch", "#the-launch"],
                    ].map(([heading, href]) => (
                      <li key={heading}>
                        <a href={href} className="text-sm text-(--muted-fg) hover:text-(--primary) transition-colors">
                          {heading}
                        </a>
                      </li>
                    ))}
                  </ul>
                </nav>
              </div>

              {/* Newsletter widget */}
              <div className="rounded-xl bg-(--accent) border border-(--primary)/20 p-5">
                <h3 className="font-semibold text-(--accent-fg) mb-2">Stay in the loop</h3>
                <p className="text-sm text-(--accent-fg) opacity-80 mb-3">
                  Get new articles delivered to your inbox every week.
                </p>
                <input
                  type="email"
                  placeholder="Your email"
                  className="w-full rounded-lg border border-(--border) bg-(--input) text-(--fg) px-3 py-2 text-sm mb-2"
                />
                <button className="w-full rounded-lg bg-(--primary) text-(--primary-fg) text-sm font-medium py-2 hover:opacity-90 transition-opacity">
                  Subscribe
                </button>
              </div>

              {/* Related posts */}
              <div>
                <h3 className="font-semibold text-sm text-(--fg) mb-3">Related posts</h3>
                <div className="space-y-3">
                  {POSTS.filter((p) => p.slug !== slug).slice(0, 3).map((p) => (
                    <a key={p.slug} href={`/blog/${p.slug}`} className="block group">
                      <p className="text-sm font-medium text-(--fg) group-hover:text-(--primary) transition-colors leading-snug">{p.title}</p>
                      <p className="text-xs text-(--muted-fg) mt-0.5">{p.date}</p>
                    </a>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
