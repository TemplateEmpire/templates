import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = { title: "Blog", description: "Security intelligence, research and insights." };
import { SiteFooter } from "@/components/layout/site-footer";
import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 * ─────────────────────────────────────────────────────────────── */

const FEATURED = {
  slug:     "zero-day-ransomware-detection",
  tag:      "Threat Research",
  tagClass: "badge-critical",
  title:    "Detecting zero-day ransomware before encryption begins: a deep-dive into behavioural analysis",
  excerpt:  "Our threat research team has reviewed many ransomware campaigns. Here's what we learned about the short window between initial access and irreversible encryption, and how to close it.",
  author:   "Sarah Mitchell",
  date:     "Feb 28, 2025",
  readTime: "14 min read",
};

const POSTS = [
  {
    slug:     "soc2-automation-guide",
    tag:      "Compliance",
    tagClass: "badge-safe",
    title:    "The definitive guide to automating SOC2 Type II evidence collection",
    excerpt:  "Manual SOC2 audits cost security teams hundreds of hours. We break down exactly how to automate the majority of evidence collection.",
    date:     "Feb 21, 2025",
    readTime: "9 min read",
  },
  {
    slug:     "mitre-attack-coverage",
    tag:      "Platform",
    tagClass: "badge-low",
    title:    `${SITE_CONFIG.name} MITRE ATT&CK coverage: how we measure it`,
    excerpt:  "Coverage metrics mean nothing without methodology. We open-source our testing framework and show every gap.",
    date:     "Feb 14, 2025",
    readTime: "11 min read",
  },
  {
    slug:     "incident-response-playbooks",
    tag:      "SOAR",
    tagClass: "badge-medium",
    title:    "Building incident response playbooks that actually work at 3am",
    excerpt:  "Most IR playbooks fail under pressure. We share the 12 principles behind playbooks that run reliably even during major incidents.",
    date:     "Feb 7, 2025",
    readTime: "7 min read",
  },
  {
    slug:     "kubernetes-security-posture",
    tag:      "Cloud Security",
    tagClass: "badge-low",
    title:    "Kubernetes security posture management: the 2025 practical guide",
    excerpt:  "K8s misconfigurations account for a meaningful share of cloud incidents. This guide covers admission control, RBAC hardening, and runtime protection.",
    date:     "Jan 31, 2025",
    readTime: "12 min read",
  },
  {
    slug:     "threat-intel-roi",
    tag:      "Threat Intel",
    tagClass: "badge-critical",
    title:    "Measuring the ROI of threat intelligence: a framework for security leaders",
    excerpt:  "Threat intel is expensive. Here's how to measure whether your investment is actually reducing risk, with real metrics.",
    date:     "Jan 24, 2025",
    readTime: "8 min read",
  },
  {
    slug:     "hipaa-breach-prevention",
    tag:      "Compliance",
    tagClass: "badge-safe",
    title:    "HIPAA breach prevention in 2025: beyond checkbox compliance",
    excerpt:  "Healthcare data breaches remain a persistent and costly problem. We analyse the recurring patterns and what actually prevents them.",
    date:     "Jan 17, 2025",
    readTime: "10 min read",
  },
];

export default function BlogPage() {
  return (
    <>
      <SiteHeader />

      <main id="main-content" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-14 text-center lg:text-left">
          <span className="badge-low text-xs rounded-full px-3 py-1 font-mono inline-block mb-4">{SITE_CONFIG.name} Blog</span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl mb-3">Security intelligence,<br />research & insights</h1>
          <p className="text-muted-foreground max-w-xl mx-auto lg:mx-0">
            Threat research, compliance guides, and security engineering deep-dives from the {SITE_CONFIG.name} team.
          </p>
        </div>

        {/* Featured post */}
        <div className="mb-12 rounded-2xl border border-border bg-card overflow-hidden group hover:border-border transition-colors">
          <div className="grid lg:grid-cols-2">
            <div className="bg-gradient-to-br from-primary/[0.08] via-surface-1 to-surface-2 min-h-[220px] flex items-center justify-center p-8">
              <div className="text-center">
                <div className="text-6xl mb-2">🔍</div>
                <div className="font-mono text-xs text-primary opacity-60">THREAT RESEARCH · EXCLUSIVE</div>
              </div>
            </div>
            <div className="p-7 flex flex-col justify-between">
              <div>
                <span className={`${FEATURED.tagClass} text-xs rounded-full px-2.5 py-0.5 font-mono inline-block mb-4`}>
                  {FEATURED.tag}
                </span>
                <h2 className="text-xl font-bold leading-snug mb-3 group-hover:text-primary transition-colors">
                  <Link href={`/blog/${FEATURED.slug}`}>{FEATURED.title}</Link>
                </h2>
                <p className="text-sm text-muted-foreground leading-relaxed mb-4">{FEATURED.excerpt}</p>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs text-muted-foreground">
                  <span>{FEATURED.author}</span>
                  <span>·</span>
                  <span>{FEATURED.date}</span>
                  <span>·</span>
                  <Clock className="h-3 w-3" />
                  <span>{FEATURED.readTime}</span>
                </div>
                <Link href={`/blog/${FEATURED.slug}`} className="flex items-center gap-1 text-xs text-primary hover:gap-2 transition-all">
                  Read <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Posts grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {POSTS.map((post) => (
            <article key={post.slug} className="group rounded-xl border border-border bg-card p-5 hover:border-border transition-colors flex flex-col">
              <span className={`${post.tagClass} text-xs rounded-full px-2.5 py-0.5 font-mono inline-block mb-3 self-start`}>
                {post.tag}
              </span>
              <h3 className="text-sm font-semibold leading-snug mb-2 group-hover:text-primary transition-colors flex-1">
                <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed mb-4">{post.excerpt}</p>
              <div className="flex items-center justify-between text-[10px] text-muted-foreground mt-auto">
                <span className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {post.readTime}
                </span>
                <span>{post.date}</span>
              </div>
            </article>
          ))}
        </div>
      </main>

      <SiteFooter />
    </>
  );
}


