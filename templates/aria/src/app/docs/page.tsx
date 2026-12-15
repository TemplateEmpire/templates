/* DEMO_CONTENT */
/*
 * This page contains sample content for demonstration purposes.
 * Replace all text, claims, and contact details with your own
 * before publishing. See CUSTOMIZATION.md for guidance.
 */
import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Zap, Code2, Puzzle, Shield, LifeBuoy, ArrowRight, Terminal } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { CopyCodeBlock } from "@/components/ui/copy-code-block";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

export const metadata: Metadata = {
  title: "Documentation",
  description: `Guides, API reference, and integration tutorials for ${SITE_CONFIG.name}, from your first API call to production deployment.`,
};

const BASE_URL = SITE_CONFIG.api.baseUrl;

const SECTIONS = [
  {
    icon: Zap,
    title: "Quick Start",
    description: "Get your first API call working in under 5 minutes.",
    href: "#quickstart",
    badge: "Start here",
  },
  {
    icon: Code2,
    title: "API Reference",
    description: "Full reference for every endpoint, parameter, and response shape.",
    href: "/api-reference/",
    badge: null,
  },
  {
    icon: Puzzle,
    title: "Integrations",
    description: "Connect to your existing docs, chat, and issue-tracker stack through native plug-ins and a public webhook API.",
    href: "/integrations/",
    badge: null,
  },
  {
    icon: Shield,
    title: "Security & Compliance",
    description: "Encryption-at-rest and in-transit details, audit-log access, data-residency options, and sub-processor transparency reports.",
    href: "/security/",
    badge: null,
  },
  {
    icon: BookOpen,
    title: "Guides",
    description: "Step-by-step tutorials for common workflows and use cases.",
    href: "/blog/",
    badge: null,
  },
  {
    icon: LifeBuoy,
    title: "Support",
    description: "Can't find what you need? Reach our team directly.",
    href: "/contact/",
    badge: null,
  },
];

const SDK_NAME = SITE_CONFIG.api.sdkPackage;

const QUICK_START_CODE = `import Client from "${SITE_CONFIG.api.sdkPackage}";

const client = new Client({ apiKey: "YOUR_API_KEY" });

const response = await client.chat.completions.create({
  model: "pro",
  messages: [{ role: "user", content: "Hello!" }],
});

return response.choices[0].message.content;`;

const POPULAR_GUIDES = [
  { title: "Build a RAG chatbot", tag: "Tutorial", href: "#quickstart" },
  { title: "Multi-model routing", tag: "Advanced", href: "/api-reference/" },
  { title: "Stream responses to UI", tag: "Tutorial", href: "/integrations/" },
];

export default function DocsPage() {
  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.5, 0.35]} intensity={0.09} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[400px] w-[600px] -translate-x-1/2 rounded-full bg-(--brand-accent)/6 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Documentation
          </p>
          <h1 className="mb-5 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Everything you need<br />to build with {SITE_CONFIG.name}
          </h1>
          <p className="text-base text-(--text-secondary) max-w-xl mx-auto leading-relaxed">
            Guides, API reference, and integration tutorials. From first API call to production deployment.
          </p>
        </div>
      </section>

      <section id="quickstart" className="px-6 pb-12 scroll-mt-24">
        <div className="mx-auto max-w-3xl rounded-2xl border border-(--glass-8) bg-(--bg-surface) overflow-hidden animate-enter">
          <div className="flex items-center gap-2 border-b border-(--glass-8) px-5 py-3">
            <Terminal className="h-4 w-4 text-(--brand-accent-text)" />
            <span className="text-xs font-medium text-(--text-secondary)">Quick Start: install &amp; first call</span>
          </div>
          <div className="p-5">
            <CopyCodeBlock code={`npm install ${SDK_NAME}`} language="bash" className="mb-3" />
            <CopyCodeBlock code={QUICK_START_CODE} language="js" />
          </div>
        </div>
      </section>

      <section className="px-6 pb-12">
        <div className="mx-auto max-w-3xl">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Popular guides
          </p>
          <div className="grid gap-3 sm:grid-cols-3">
            {POPULAR_GUIDES.map((guide, i) => (
              <Link
                key={guide.title}
                href={guide.href}
                className="group flex flex-col rounded-xl border border-(--glass-8) bg-(--bg-surface) p-4 transition-colors hover:border-(--brand-accent)/30 hover:bg-(--bg-surface-hover) animate-enter"
                style={{ animationDelay: `${i * 0.06 + 0.1}s` }}
              >
                <span className="mb-2 w-fit rounded-full bg-(--brand-accent)/10 px-2 py-0.5 text-xs font-medium text-(--brand-accent-text)">
                  {guide.tag}
                </span>
                <span className="text-sm font-medium text-(--text-primary)">{guide.title}</span>
                <span className="mt-2 flex items-center gap-1 text-xs text-(--text-tertiary) group-hover:text-(--brand-accent-text)">
                  Read guide <ArrowRight className="h-3 w-3" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      <section className="px-6 pb-24">
        <div className="mx-auto max-w-3xl grid gap-3 sm:grid-cols-2">
          {SECTIONS.map((section, i) => (
            <Link
              key={section.title}
              href={section.href}
              className="group flex h-full flex-col rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6 transition-colors hover:border-(--brand-accent)/30 hover:bg-(--bg-surface-hover) animate-enter"
              style={{ animationDelay: `${i * 0.05}s` }}
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-(--brand-accent)/10">
                  <section.icon className="h-4.5 w-4.5 text-(--brand-accent-text)" />
                </div>
                {section.badge && (
                  <span className="rounded-full bg-(--brand-accent)/10 px-2 py-0.5 text-xs font-medium text-(--brand-accent-text)">
                    {section.badge}
                  </span>
                )}
              </div>
              <p className="mb-1 text-sm font-semibold text-(--text-primary)">{section.title}</p>
              <p className="flex-1 text-sm text-(--text-secondary) leading-relaxed">{section.description}</p>
              <div className="mt-4 flex items-center gap-1 text-xs font-medium text-(--text-tertiary) transition-colors group-hover:text-(--brand-accent-text)">
                Read more <ArrowRight className="h-3.5 w-3.5" />
              </div>
            </Link>
          ))}
        </div>

        <div className="mx-auto mt-4 max-w-3xl rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-5 text-center">
          <p className="text-xs text-(--text-tertiary)">
            Base URL:{" "}
            <code className="font-mono text-(--text-secondary)">{BASE_URL}</code>
          </p>
        </div>
      </section>

      </main>
      <Footer />
    </>
  );
}
