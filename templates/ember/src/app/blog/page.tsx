"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { SITE_CONFIG } from "@/config/site";

const POSTS = [
  { slug: "how-we-built-ember", title: `How We Built ${SITE_CONFIG.name} in 90 Days`, excerpt: `A behind-the-scenes look at how our small team built and shipped ${SITE_CONFIG.name} using our own platform, from idea to launch in just 90 days.`, date: "Mar 1, 2026", category: "Engineering", readTime: "8 min read", author: "Sarah Whitmore" },
  { slug: "startup-velocity-framework", title: "The Startup Velocity Framework", excerpt: "Speed is a feature. Learn the framework we use internally to prioritize ruthlessly and ship continuously without sacrificing quality.", date: "Feb 20, 2026", category: "Product", readTime: "5 min read", author: "Daniel Park" },
  { slug: "designing-for-speed", title: "Designing for Speed Without Sacrificing Beauty", excerpt: `How we approach UI design at ${SITE_CONFIG.name}, balancing aesthetics with performance to create interfaces that feel instant.`, date: "Feb 10, 2026", category: "Design", readTime: "6 min read", author: "Marcus Reid" },
  { slug: "startup-velocity-benchmarks", title: "Launching the Startup Velocity Benchmarks", excerpt: "Today we are sharing the operating benchmarks we use to help startups understand where workflow friction hides.", date: "Jan 25, 2026", category: "Company", readTime: "3 min read", author: "Sarah Whitmore" },
  { slug: "api-first-architecture", title: "Why API-First is the Only Way to Build", excerpt: `We built ${SITE_CONFIG.name} API-first from day one. Here is why that decision has paid off enormously and how you can apply the same approach.`, date: "Jan 15, 2026", category: "Engineering", readTime: "7 min read", author: "James Holloway" },
  { slug: "customer-obsession", title: "Customer Obsession Isn't a Buzzword", excerpt: "The actual practices we use to stay close to customers, from weekly user interviews to our public changelog and roadmap.", date: "Jan 5, 2026", category: "Company", readTime: "4 min read", author: "Priya Nair" },
];

const CATEGORIES = ["All", "Engineering", "Product", "Design", "Company"];

type BadgeVariant = "default" | "primary" | "success" | "secondary" | "outline" | "destructive";

const CATEGORY_VARIANT: Record<string, BadgeVariant> = {
  Engineering: "primary",
  Product: "success",
  Design: "secondary",
  Company: "outline",
};

export default function BlogPage() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const featured = POSTS[0];
  const filtered = POSTS.slice(1).filter(
    (p) => activeCategory === "All" || p.category === activeCategory
  );

  return (
    <>
      <Navbar />
      <main id="main-content">
        {/* Hero */}
        <section className="py-16 lg:py-20 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <h1 className="font-display font-extrabold text-5xl lg:text-6xl text-(--fg) tracking-tight mb-4">
                The {SITE_CONFIG.name} Blog
              </h1>
              <p className="text-xl text-(--muted-fg) max-w-xl mx-auto">
                Insights on building startups, shipping fast, and scaling smart.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Featured Post */}
        <section className="pb-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <Link href={`/blog/${featured.slug}`} className="block group">
                <div className="rounded-2xl bg-gradient-to-br from-(--p-accent-600) to-(--p-accent-700) p-8 md:p-12 text-white relative overflow-hidden card-shadow-hover">
                  <div className="absolute inset-0 bg-black/20" />
                  <div className="relative">
                    <Badge className="mb-4 bg-white/20 text-white border border-white/30">{featured.category}</Badge>
                    <h2 className="font-display font-extrabold text-3xl md:text-4xl mb-4 group-hover:underline decoration-white/50">
                      {featured.title}
                    </h2>
                    <p className="text-white/80 text-lg mb-6 max-w-2xl">{featured.excerpt}</p>
                    <div className="flex items-center gap-4 text-sm text-white/70">
                      <span>{featured.author}</span>
                      <span>·</span>
                      <span>{featured.date}</span>
                      <span>·</span>
                      <span>{featured.readTime}</span>
                    </div>
                  </div>
                </div>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Category filter + posts */}
        <section className="pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="flex flex-wrap gap-2 mb-8"
            >
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    activeCategory === cat
                      ? "bg-(--primary) text-(--primary-fg)"
                      : "bg-(--muted) text-(--muted-fg) hover:text-(--fg)"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </motion.div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((post, i) => (
                <motion.div
                  key={post.slug}
                  initial={false}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.5, delay: i * 0.08 }}
                >
                  <Link href={`/blog/${post.slug}`} className="block group h-full">
                    <div className="rounded-xl border border-(--border) bg-(--card) p-6 h-full flex flex-col card-shadow hover:card-shadow-hover transition-shadow">
                      <Badge variant={CATEGORY_VARIANT[post.category] ?? "default"} className="self-start mb-3">
                        {post.category}
                      </Badge>
                      <h3 className="font-display font-bold text-xl text-(--fg) mb-2 group-hover:text-(--primary) transition-colors leading-snug flex-1">
                        {post.title}
                      </h3>
                      <p className="text-sm text-(--muted-fg) leading-relaxed mb-4">{post.excerpt}</p>
                      <div className="flex items-center gap-3 text-xs text-(--muted-fg) mt-auto">
                        <span>{post.author}</span>
                        <span>·</span>
                        <span>{post.date}</span>
                        <span>·</span>
                        <span>{post.readTime}</span>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Newsletter */}
        <motion.section
          initial={false}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="pb-20"
        >
          <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center">
            <div className="rounded-2xl bg-(--accent) border border-(--primary)/20 p-10">
              <h2 className="font-display font-bold text-2xl text-(--accent-fg) mb-2">Never miss an article</h2>
              <p className="text-(--accent-fg) opacity-80 mb-6">
                Get our latest posts delivered straight to your inbox. No spam, unsubscribe anytime.
              </p>
              {subscribed ? (
                <p className="text-(--primary) font-semibold">Thanks for subscribing!</p>
              ) : (
                <div className="flex flex-col sm:flex-row gap-2 max-w-sm mx-auto">
                  <Input
                    type="email"
                    placeholder="you@startup.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="flex-1"
                  />
                  <Button onClick={() => setSubscribed(true)} disabled={!email}>
                    Subscribe
                  </Button>
                </div>
              )}
            </div>
          </div>
        </motion.section>
      </main>
      <Footer />
    </>
  );
}
