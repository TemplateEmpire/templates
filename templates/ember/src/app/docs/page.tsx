"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Search, ChevronRight } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { SITE_CONFIG } from "@/config/site";

const NAV_SECTIONS = [
  {
    title: "Getting Started",
    items: ["Introduction", "Quick Start", "Installation", "Configuration"],
  },
  {
    title: "Guides",
    items: ["Analytics Setup", "Building Integrations", "Workflow Automation", "Team Management"],
  },
  {
    title: "API Reference",
    items: ["Authentication", "Events API", "Analytics API", "Webhooks", "Rate Limits"],
  },
  {
    title: "Integrations",
    items: ["Billing", "Chat", "Repositories", "Docs", "All Integrations"],
  },
  {
    title: "Changelog",
    items: ["v1.2.0", "v1.1.0", "v1.0.0"],
  },
];

const QUICK_START_STEPS = [
  { step: 1, title: "Create your account", description: "Sign up at ember.example and create your first workspace. It only takes 60 seconds." },
  { step: 2, title: "Install the SDK", description: `Install the ${SITE_CONFIG.name} SDK in your project using npm, yarn, or pnpm.` },
  { step: 3, title: `Initialize ${SITE_CONFIG.name}`, description: `Import and initialize ${SITE_CONFIG.name} with your API key from the dashboard.` },
  { step: 4, title: "Track your first event", description: "Send your first event and watch it appear in your dashboard in real time." },
];

export default function DocsPage() {
  const [query, setQuery] = useState("");
  const [activeItem, setActiveItem] = useState("Introduction");

  return (
    <>
      <Navbar />
      <main id="main-content">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
            {/* Sidebar */}
            <aside className="lg:col-span-1">
              <div className="sticky top-24 space-y-6">
                {/* Search */}
                <div className="relative">
                  <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-(--muted-fg)" />
                  <input
                    type="text"
                    placeholder="Search docs..."
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    className="w-full rounded-lg border border-(--border) bg-(--muted) pl-9 pr-3 py-2 text-sm text-(--fg) placeholder:text-(--muted-fg) focus:outline-none focus:ring-2 focus:ring-(--ring)"
                  />
                </div>

                {/* Nav */}
                <nav>
                  {NAV_SECTIONS.map((section) => {
                    const visibleItems = query
                      ? section.items.filter((item) => item.toLowerCase().includes(query.toLowerCase()))
                      : section.items;
                    if (query && visibleItems.length === 0) return null;
                    return (
                      <div key={section.title} className="mb-5">
                        <p className="text-xs font-bold text-(--muted-fg) uppercase tracking-wider mb-2">
                          {section.title}
                        </p>
                        <ul className="space-y-0.5">
                          {visibleItems.map((item) => (
                            <li key={item}>
                              <button
                                onClick={() => setActiveItem(item)}
                                className={`w-full text-left px-3 py-1.5 rounded-lg text-sm transition-colors ${
                                  activeItem === item
                                    ? "bg-(--accent) text-(--primary) font-medium"
                                    : "text-(--muted-fg) hover:text-(--fg) hover:bg-(--muted)"
                                }`}
                              >
                                {item}
                              </button>
                            </li>
                          ))}
                        </ul>
                      </div>
                    );
                  })}
                </nav>
              </div>
            </aside>

            {/* Content */}
            <motion.article
              key={activeItem}
              initial={false}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35 }}
              className="lg:col-span-3 min-w-0"
            >
              {/* Breadcrumb */}
              <div className="flex items-center gap-1 text-xs text-(--muted-fg) mb-6">
                <span>Docs</span>
                <ChevronRight size={12} />
                <span>Getting Started</span>
                <ChevronRight size={12} />
                <span className="text-(--fg)">{activeItem}</span>
              </div>

              <h1 className="font-display font-extrabold text-4xl text-(--fg) tracking-tight mb-4">
                Getting Started with {SITE_CONFIG.name}
              </h1>
              <p className="text-lg text-(--muted-fg) leading-relaxed mb-8">
                Welcome to {SITE_CONFIG.name}. This guide will walk you through setting up your account, installing the SDK, and sending your first event in under 5 minutes.
              </p>

              {/* Quick start steps */}
              <h2 className="font-display font-bold text-2xl text-(--fg) mb-5">Quick Start</h2>
              <div className="space-y-4 mb-8">
                {QUICK_START_STEPS.map((s) => (
                  <div key={s.step} className="flex gap-4 p-4 rounded-xl border border-(--border) bg-(--card)">
                    <div className="w-8 h-8 rounded-full bg-(--primary) text-(--primary-fg) flex items-center justify-center text-sm font-bold shrink-0">
                      {s.step}
                    </div>
                    <div>
                      <p className="font-semibold text-(--fg) mb-1">{s.title}</p>
                      <p className="text-sm text-(--muted-fg)">{s.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Installation */}
              <h2 className="font-display font-bold text-2xl text-(--fg) mb-4">Installation</h2>
              <p className="text-(--muted-fg) mb-4">Install the {SITE_CONFIG.name} SDK using your preferred package manager:</p>
              <div className="rounded-xl overflow-hidden mb-6">
                <div className="bg-(--p-ink-800) px-4 py-2 flex items-center justify-between">
                  <span className="text-xs text-(--p-ink-300)">Terminal</span>
                  <div className="flex gap-1">
                    <div className="w-2.5 h-2.5 rounded-full bg-(--destructive)" />
                    <div className="w-2.5 h-2.5 rounded-full bg-(--accent)" />
                    <div className="w-2.5 h-2.5 rounded-full bg-(--primary)" />
                  </div>
                </div>
                <pre className="bg-(--p-ink-900) text-(--p-accent-400) px-4 py-4 text-sm overflow-x-auto">
                  <code>{`# npm
npm install @ember/sdk

# yarn
yarn add @ember/sdk

# pnpm
pnpm add @ember/sdk`}</code>
                </pre>
              </div>

              <h2 className="font-display font-bold text-2xl text-(--fg) mb-4">Basic Usage</h2>
              <div className="rounded-xl overflow-hidden mb-6">
                <div className="bg-(--p-ink-800) px-4 py-2 flex items-center">
                  <span className="text-xs text-(--p-ink-300)">TypeScript</span>
                </div>
                <pre className="bg-(--p-ink-900) text-(--p-accent-400) px-4 py-4 text-sm overflow-x-auto">
                  <code>{`import { ${SITE_CONFIG.name} } from '@ember/sdk';

const ember = new ${SITE_CONFIG.name}({
  apiKey: process.env.EMBER_API_KEY!,
});

// Identify a user
await ember.identify(userId, {
  email: user.email,
  name: user.name,
  plan: 'growth',
  createdAt: user.createdAt,
});

// Track an event
await ember.track('feature_used', {
  feature: 'analytics_dashboard',
  userId,
});`}</code>
                </pre>
              </div>

              {/* Note callout */}
              <div className="rounded-xl bg-(--accent) border border-(--primary)/20 p-5 mb-8">
                <div className="flex gap-3">
                  <span className="text-lg">💡</span>
                  <div>
                    <p className="font-semibold text-(--accent-fg) mb-1">Pro tip</p>
                    <p className="text-sm text-(--accent-fg) opacity-85 leading-relaxed">
                      Initialize {SITE_CONFIG.name} as a singleton in your app entry point and export it for use across your codebase. For Next.js, create a{" "}
                      <code className="rounded bg-(--primary)/10 px-1">lib/ember.ts</code> file and import from there.
                    </p>
                  </div>
                </div>
              </div>

              {/* Next steps */}
              <h2 className="font-display font-bold text-2xl text-(--fg) mb-4">Next Steps</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {["Configure analytics", "Set up integrations", "Build automations", "Explore the API"].map((step) => (
                  <button
                    key={step}
                    className="flex items-center justify-between p-4 rounded-xl border border-(--border) bg-(--card) hover:border-(--primary) hover:bg-(--accent) transition-colors text-left"
                    onClick={() => setActiveItem(step)}
                  >
                    <span className="text-sm font-medium text-(--fg)">{step}</span>
                    <ChevronRight size={16} className="text-(--muted-fg)" />
                  </button>
                ))}
              </div>
            </motion.article>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
