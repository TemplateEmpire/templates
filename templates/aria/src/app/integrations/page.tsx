/* DEMO_CONTENT */
/*
 * Integrations marketplace - fictional designed brand names used for
 * illustrative purposes. None of the names correspond to real products.
 * Replace each entry with your actual integration partners (and confirm
 * trademark-usage rules with each partner) before publishing.
 */
"use client";

import { useState } from "react";
import Link from "next/link";
import { Search, ArrowRight, ExternalLink, Puzzle, Zap, Database, MessageSquare, Shield, BarChart3, Code2, Cloud, GitBranch, Layers, Bot, FileText, Users } from "lucide-react";
import { AmbientGlow } from "@/components/ui/ambient-glow";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/lib/site-config";

type Category = "all" | "ai" | "data" | "productivity" | "developer" | "security";

interface Integration {
  name: string;
  description: string;
  category: Category;
  icon: typeof Puzzle;
  status: "live" | "beta" | "coming-soon";
  color: string;
}

const CATEGORIES: { value: Category; label: string }[] = [
  { value: "all", label: "All" },
  { value: "ai", label: "AI Models" },
  { value: "data", label: "Data & Storage" },
  { value: "productivity", label: "Productivity" },
  { value: "developer", label: "Developer" },
  { value: "security", label: "Security" },
];

const INTEGRATIONS: Integration[] = [
  { name: "Atlas LLM", description: "Frontier general-purpose model family for text, code, and image generation with streaming output.", category: "ai", icon: Bot, status: "live", color: "text-(--brand-accent-text)" },
  { name: "Reasoner", description: "Long-context reasoning models (up to 1M tokens) for nuanced drafting and analysis tasks.", category: "ai", icon: Bot, status: "live", color: "text-(--brand-accent-text)" },
  { name: "Prism", description: "Multimodal model family supporting image, audio, and document understanding in a single pass.", category: "ai", icon: Bot, status: "live", color: "text-(--brand-accent-text)" },
  { name: "Forge OSS", description: "Open-weight inference runtime for self-hosted LLM deployment with full data residency.", category: "ai", icon: Bot, status: "live", color: "text-(--brand-accent-text)" },
  { name: "Lumen", description: "Efficient multilingual mixture-of-experts models optimised for low-latency European languages.", category: "ai", icon: Bot, status: "beta", color: "text-(--brand-accent-text)" },
  { name: "Anchor RAG", description: "Retrieval-augmented generation endpoints tuned for enterprise search and grounded answers.", category: "ai", icon: Bot, status: "coming-soon", color: "text-(--brand-accent-text)" },
  { name: "Demo Data Provider A", description: "Relational database with a vector extension for semantic search over embeddings.", category: "data", icon: Database, status: "live", color: "text-severity-info" },
  { name: "Index", description: "Managed vector database for high-performance similarity search and RAG pipelines.", category: "data", icon: Database, status: "live", color: "text-severity-info" },
  { name: "Cape", description: "Open-source backend with auth, real-time subscriptions, and pgvector-powered embeddings.", category: "data", icon: Database, status: "live", color: "text-severity-info" },
  { name: "Cache", description: "In-memory caching for prompt templates, session state, and token-usage rate limiting.", category: "data", icon: Zap, status: "live", color: "text-severity-info" },
  { name: "Pulse", description: "Send AI responses to team channels, accept prompts via slash commands, and ship usage alerts.", category: "productivity", icon: MessageSquare, status: "live", color: "text-severity-success" },
  { name: "Pages", description: "Import wiki pages as RAG context and export AI outputs as structured documents.", category: "productivity", icon: FileText, status: "live", color: "text-severity-success" },
  { name: "Trail", description: "Auto-generate issue descriptions, triage incoming bug reports, and summarise sprint plans.", category: "productivity", icon: Layers, status: "beta", color: "text-severity-success" },
  { name: "Beacon", description: `${SITE_CONFIG.name} assistant inside team-chat channels with admin-scoped access controls.`, category: "productivity", icon: Users, status: "coming-soon", color: "text-severity-success" },
  { name: "Forge", description: "Pull-request summaries, code-review assistance, and commit-message drafting from diffs.", category: "developer", icon: GitBranch, status: "live", color: "text-(--text-secondary)" },
  { name: "Crest", description: "One-click static export hosting with edge functions, preview environments, and analytics.", category: "developer", icon: Cloud, status: "live", color: "text-(--text-secondary)" },
  { name: "Quill", description: "Editor extension for inline prompt editing, RAG-powered suggestions, and quick model switching.", category: "developer", icon: Code2, status: "beta", color: "text-(--text-secondary)" },
  { name: "Telescope", description: "Monitoring and observability for API latency, error rates, and per-model token-usage metrics.", category: "developer", icon: BarChart3, status: "live", color: "text-(--text-secondary)" },
  { name: "Citadel SSO", description: "Enterprise SSO with SAML 2.0 and OIDC, plus organisation-level tenant isolation.", category: "security", icon: Shield, status: "live", color: "text-severity-warning" },
  { name: "Vaultkey", description: "Secrets-management integration for API-key rotation, vault-scoped access, and audit logs.", category: "security", icon: Shield, status: "beta", color: "text-severity-warning" },
];

const STATUS_STYLE = {
  live: "bg-[var(--severity-success)]/10 text-[var(--severity-success)]",
  beta: "bg-[var(--severity-warning)]/10 text-[var(--severity-warning)]",
  "coming-soon": "bg-(--glass-5) text-(--text-tertiary)",
};
const STATUS_LABEL = { live: "Live", beta: "Beta", "coming-soon": "Coming soon" };

export default function IntegrationsPage() {
  const [filter, setFilter] = useState<Category>("all");
  const [search, setSearch] = useState("");

  const filtered = INTEGRATIONS.filter((i) => {
    const matchCategory = filter === "all" || i.category === filter;
    const matchSearch = !search || i.name.toLowerCase().includes(search.toLowerCase()) || i.description.toLowerCase().includes(search.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <>
      <Navbar />
      <main id="main-content" className="noise-grain relative min-h-screen overflow-x-hidden bg-(--bg-deep)">

      {/* Hero */}
      <section className="relative px-6 pt-32 pb-16">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <div className="hidden dark:block h-full w-full">
            <AmbientGlow centre={[0.5, 0.3]} radius={[0.6, 0.4]} intensity={0.10} />
          </div>
          <div className="dark:hidden absolute left-1/2 top-0 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-(--brand-accent)/5 blur-[120px]" />
        </div>
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-4 text-xs font-semibold uppercase tracking-widest text-(--brand-accent-text)">
            Integrations
          </p>
          <h1 className="mb-4 font-display text-4xl font-normal tracking-tight md:text-5xl">
            Connect everything
          </h1>
          <p className="text-lg text-(--text-secondary)">
            {SITE_CONFIG.name} plugs into your existing stack: AI models, databases, productivity tools, and developer platforms.
          </p>
        </div>
      </section>

      {/* Filters + Search */}
      <section className="px-6 pb-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Category pills */}
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((c) => (
                <button
                  key={c.value}
                  onClick={() => setFilter(c.value)}
                  aria-pressed={filter === c.value}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
                    filter === c.value
                      ? "bg-(--brand-accent) text-brand-accent-foreground"
                      : "bg-(--glass-5) text-(--text-secondary) hover:bg-(--glass-10)"
                  }`}
                >
                  {c.label}
                </button>
              ))}
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-(--text-tertiary)" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search integrations…"
                aria-label="Search integrations"
                className="w-full rounded-xl border border-(--glass-10) bg-(--bg-elevated) py-2 pl-9 pr-4 text-sm text-(--text-primary) placeholder:text-(--text-tertiary) focus:border-(--brand-accent) focus:outline-none focus:ring-1 focus:ring-(--brand-accent) sm:w-64"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Grid */}
      <section className="px-6 pb-20">
        <div className="mx-auto grid max-w-5xl grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((integration) => (
            <div
              key={integration.name}
              className="group flex flex-col rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-6 transition-all hover:border-(--brand-accent)/30 hover:shadow-[0_0_30px_var(--brand-glow)]"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-(--glass-5)">
                  <integration.icon className={`h-5 w-5 ${integration.color}`} />
                </div>
                <span className={`rounded-full px-2 py-0.5 text-xs font-bold uppercase tracking-wider ${STATUS_STYLE[integration.status]}`}>
                  {STATUS_LABEL[integration.status]}
                </span>
              </div>
              <h2 className="mb-1 text-sm font-semibold text-(--text-primary)">{integration.name}</h2>
              <p className="mb-4 flex-1 text-xs leading-relaxed text-(--text-tertiary)">{integration.description}</p>
              <div className="flex items-center gap-1 text-xs font-medium text-(--brand-accent-text) opacity-0 transition-opacity group-hover:opacity-100">
                {integration.status === "coming-soon" ? "Notify me" : "Learn more"} <ArrowRight className="h-3 w-3" />
              </div>
            </div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="mx-auto max-w-5xl py-16 text-center">
            <Puzzle className="mx-auto mb-4 h-10 w-10 text-(--text-tertiary)" />
            <p className="text-sm text-(--text-secondary)">No integrations match your search.</p>
          </div>
        )}
      </section>

      {/* CTA */}
      <section className="px-6 pb-20">
        <div className="mx-auto max-w-3xl rounded-2xl border border-(--glass-8) bg-(--bg-surface) p-8 text-center md:p-12">
          <h2 className="mb-2 font-display text-2xl font-normal tracking-tight">Need a custom integration?</h2>
          <p className="mb-6 text-sm text-(--text-secondary)">
            Use our REST API and webhook system to connect {SITE_CONFIG.name} to any tool in your workflow. Enterprise customers get dedicated integration support.
          </p>
          <div className="flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
            <Link href="/docs/" className="flex items-center gap-2 rounded-xl bg-(--brand-accent) px-6 py-2.5 text-sm font-medium text-brand-accent-foreground transition-colors hover:bg-(--brand-accent-hover)">
              View API docs <ExternalLink className="h-3.5 w-3.5" />
            </Link>
            <a href="/contact/" className="flex items-center gap-2 rounded-xl border border-(--glass-10) px-6 py-2.5 text-sm font-medium text-(--text-primary) transition-colors hover:bg-(--glass-5)">
              Contact sales <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>
      </section>

      </main>
      <Footer />
    </>
  );
}
