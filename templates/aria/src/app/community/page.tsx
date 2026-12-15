/* DEMO_CONTENT */
/*
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */
import type { Metadata } from "next";
import { MessageCircle, Github, Twitter, Youtube, Users, BookOpen, ArrowRight, Star } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getRenderableUrl, SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Community",
  description: `Join the ${SITE_CONFIG.name} community: forums, chat, events, and the people building alongside us.`,
};

const CHANNELS = [
  {
    icon: MessageCircle,
    name: "Discord",
    description: `Join writing teams sharing ${SITE_CONFIG.name} workflows, prompt patterns, release checklists, and practical AI governance notes.`,
    members: "Private beta",
    cta: "Join Discord",
    href: getRenderableUrl(SITE_CONFIG.social.discord),
    highlight: true,
  },
  {
    icon: Github,
    name: "GitHub",
    description: "Browse our open-source SDKs, integrations, and code examples. Report bugs, request features, and contribute to the ecosystem.",
    members: "Public",
    cta: "View GitHub",
    href: getRenderableUrl(SITE_CONFIG.social.github),
    highlight: false,
  },
  {
    icon: Twitter,
    name: "X / Twitter",
    description: `Follow ${SITE_CONFIG.social.twitterHandle} for product updates, tips, and developer content. We post release notes and tutorials as they ship.`,
    members: "Public",
    cta: "Follow us",
    href: getRenderableUrl(SITE_CONFIG.social.twitter),
    highlight: false,
  },
  {
    icon: Youtube,
    name: "YouTube",
    description: `In-depth tutorials, demos, and conference talks. Learn how to build production AI features with ${SITE_CONFIG.name} from scratch.`,
    members: "Public",
    cta: "Subscribe",
    href: getRenderableUrl(SITE_CONFIG.social.youtube),
    highlight: false,
  },
];

const SHOWCASE = [
  { title: `Launch-plan workspace using ${SITE_CONFIG.name} Pro`, author: "Built by @demo-customer-a", stars: "128" },
  { title: `Editorial workflow using ${SITE_CONFIG.name} Fast`, author: "Built by @demo-customer-b", stars: "96" },
  { title: "Browser extension for AI-assisted drafts", author: "Built by @demo-customer-c", stars: "84" },
  { title: "Notes plugin with semantic search", author: "Built by @demo-customer-d", stars: "72" },
  { title: "Contract analysis workflow", author: "Built by @demo-customer-e", stars: "61" },
  { title: "Support triage workflow", author: "Built by @demo-customer-f", stars: "48" },
];

export default function CommunityPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.55, 0.35]} intensity={0.09} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[400px] w-[700px] -translate-x-1/2 rounded-full bg-(--brand-accent)/6 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Community
          </p>
          <h1 className="mb-5 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Build with others
          </h1>
          <p className="text-base text-(--text-secondary) max-w-xl mx-auto leading-relaxed">
            Join builders sharing workflows, prompts, and production patterns for {SITE_CONFIG.name}.
          </p>
        </div>
      </section>

      {/* Channels */}
      <section className="px-6 pb-16">
        <div className="mx-auto max-w-3xl grid gap-3 sm:grid-cols-2">
          {CHANNELS.map((ch, i) => {
            const content = (
              <>
                <div className="mb-4 flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--brand-accent)/10">
                    <ch.icon className="h-4.5 w-4.5 text-(--brand-accent-text)" />
                  </div>
                  <span className="text-xs text-(--text-tertiary)">{ch.members}</span>
                </div>
                <p className="mb-1 text-sm font-semibold text-(--text-primary)">{ch.name}</p>
                <p className="flex-1 text-sm leading-relaxed text-(--text-secondary)">{ch.description}</p>
                <div className="mt-4 flex items-center gap-1 text-xs font-medium text-(--brand-accent-text)">
                  {ch.href ? ch.cta : "Channel opening soon"} {ch.href && <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />}
                </div>
              </>
            );
            const className = `group flex flex-col rounded-2xl border p-6 transition-colors animate-enter ${
              ch.highlight
                ? "border-(--brand-accent)/30 bg-(--brand-accent)/5 hover:bg-(--brand-accent)/10"
                : "border-(--glass-8) bg-(--bg-surface) hover:border-(--brand-accent)/20 hover:bg-(--bg-surface-hover)"
            }`;
            return ch.href ? (
              <a
                key={ch.name}
                href={ch.href}
                className={className}
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                {content}
              </a>
            ) : (
              <article
                key={ch.name}
                className={className}
                style={{ animationDelay: `${i * 0.06}s` }}
              >
                {content}
              </article>
            );
          })}
        </div>
      </section>

      {/* Community showcase */}
      <section className="px-6 pb-24">
        <div className="mx-auto max-w-3xl">
          <div className="mb-6 flex items-center gap-3">
            <BookOpen className="h-5 w-5 text-(--brand-accent-text)" />
            <h2 className="font-display text-xl font-normal tracking-tight">Built with {SITE_CONFIG.name}</h2>
            <span className="ml-auto text-xs text-(--text-tertiary)">Community showcase</span>
          </div>

          {/* Featured project */}
          {SHOWCASE[0] && (
            <div className="mb-4 rounded-2xl border border-(--brand-accent)/20 bg-(--brand-accent)/5 p-6">
              <div className="mb-2 flex items-center gap-2">
                <span className="rounded-full bg-(--brand-accent)/15 px-2 py-0.5 text-xs font-medium text-(--brand-accent-text)">Featured</span>
                <div className="ml-auto flex items-center gap-1 text-xs text-(--text-tertiary)">
                  <Star className="h-3.5 w-3.5" />
                  {SHOWCASE[0].stars}
                </div>
              </div>
              <p className="text-base font-semibold text-(--text-primary)">{SHOWCASE[0].title}</p>
              <p className="mt-1 text-sm text-(--text-secondary)">{SHOWCASE[0].author}</p>
            </div>
          )}

          {/* Remaining projects */}
          <div className="space-y-2">
            {SHOWCASE.slice(1).map((item) => (
              <div
                key={item.title}
                className="flex items-center justify-between rounded-xl border border-(--glass-8) bg-(--bg-surface) px-5 py-4 transition-colors hover:border-(--brand-accent)/20 hover:bg-(--bg-surface-hover)"
              >
                <div>
                  <p className="text-sm text-(--text-primary)">{item.title}</p>
                  <p className="mt-0.5 text-xs text-(--text-tertiary)">{item.author}</p>
                </div>
                <div className="flex items-center gap-1 text-xs text-(--text-tertiary)">
                  <Star className="h-3.5 w-3.5" />
                  {item.stars}
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="mt-8 rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6 text-center">
            <Users className="mx-auto mb-3 h-5 w-5 text-(--brand-accent-text)" />
            <p className="mb-1 text-sm font-semibold text-(--text-primary)">Share what you&apos;ve built</p>
            <p className="text-sm text-(--text-secondary)">
              Post in our Discord <span className="font-mono text-xs text-(--brand-accent-text)">#showcase</span> channel or tag{" "}
              <span className="font-mono text-xs text-(--brand-accent-text)">{SITE_CONFIG.social.twitterHandle}</span> on Twitter to be featured here.
            </p>
          </div>
        </div>
      </section>

      </main>
      <Footer />
    </>
  );
}
