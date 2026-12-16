/* DEMO_CONTENT
 * Blog listing renders sample editorial entries (mock authors, fictional
 * metrics, placeholder headlines). Replace the demo records in
 * src/lib/emissions-data.ts before publishing. See DEMO_CONTENT.md.
 */
import type { Metadata } from "next";
import { SiteHeader } from "@/components/marketing/site-header";
import { SiteFooter } from "@/components/marketing/site-footer";
import { BLOG_POSTS } from "@/lib/emissions-data";
import { BlogGrid } from "@/components/blog/blog-grid";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  alternates: { canonical: '/blog/' },
  title: 'Insights: ESG Research & Regulatory Analysis',
  description:
    `ESG research, methodology guides, and regulatory analysis from the ${SITE_CONFIG.name} team of climate and compliance experts.`,
};

export default function BlogPage() {
  return (
    <>
      <SiteHeader />
      <main id="main-content" className="min-h-screen bg-background">
        {/* ── Hero ──────────────────────────────────────────────── */}
        <section className="border-b border-border bg-surface-1">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
            <div className="max-w-2xl">
              <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-3">
                The {SITE_CONFIG.name} Blog
              </p>
              <h1 className="text-4xl font-bold text-foreground font-sans md:text-5xl mb-4 leading-tight">
                {SITE_CONFIG.name} Insights
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed md:text-xl">
                ESG research, methodology guides, and regulatory analysis from
                our team of climate and compliance experts.
              </p>
            </div>
          </div>
        </section>

        {/* ── Article grid (client — handles category filtering) ── */}
        <BlogGrid posts={BLOG_POSTS} />
      </main>
      <SiteFooter />
    </>
  );
}
