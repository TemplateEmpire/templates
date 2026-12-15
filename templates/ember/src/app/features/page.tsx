"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { BarChart3, Puzzle, Zap, Code, Globe, Shield, Lock, RefreshCw, Search, Bell, FileText, Database } from "lucide-react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { SITE_CONFIG } from "@/config/site";

const ALL_FEATURES = [
  { icon: BarChart3, label: "Real-time Analytics" },
  { icon: Puzzle, label: "100+ Integrations" },
  { icon: Zap, label: "Workflow Automation" },
  { icon: Code, label: "REST & GraphQL API" },
  { icon: Globe, label: "Custom Domains" },
  { icon: Shield, label: "SSO / SAML" },
  { icon: Lock, label: "End-to-end Encryption" },
  { icon: RefreshCw, label: "Auto-sync & Webhooks" },
  { icon: Search, label: "Full-text Search" },
  { icon: Bell, label: "Smart Alerts" },
  { icon: FileText, label: "Audit Logs" },
  { icon: Database, label: "Data Export" },
];

export default function FeaturesPage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        {/* Hero */}
        <section className="py-16 lg:py-24 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <h1 className="font-display font-extrabold text-5xl lg:text-6xl text-(--fg) tracking-tight mb-5">
                Every feature you need
                <br className="hidden sm:block" /> to move faster
              </h1>
              <p className="text-xl text-(--muted-fg) max-w-xl mx-auto mb-8">
                Everything in one place (analytics, integrations, automation, and developer tools) so your team can focus on what matters.
              </p>
              <Button size="lg" asChild>
                <Link href="/register/">Start building free</Link>
              </Button>
            </motion.div>
          </div>
        </section>

        {/* Feature 1: Analytics — text left, visual right */}
        <section className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-(--accent) px-3 py-1.5 mb-4">
                  <BarChart3 size={14} className="text-(--primary)" />
                  <span className="text-xs font-semibold text-(--accent-fg)">Analytics</span>
                </div>
                <h2 className="font-display font-extrabold text-4xl text-(--fg) mb-5">
                  Analytics that actually tell you something
                </h2>
                <p className="text-(--muted-fg) leading-relaxed mb-5">
                  Real-time dashboards that go beyond page views. Track product metrics, user funnels, revenue attribution, and custom events, all without a data engineer.
                </p>
                <ul className="space-y-3">
                  {["Real-time event tracking", "Funnel analysis & retention", "Revenue & MRR dashboards", "Custom metrics & KPIs"].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-(--fg)">
                      <span className="w-1.5 h-1.5 rounded-full bg-(--primary) shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
              <motion.div
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="rounded-2xl bg-(--card) border border-(--border) p-6 card-shadow"
              >
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-sm font-semibold text-(--fg)">Monthly Active Users</p>
                  <span className="text-xs text-(--primary) font-medium">+24.3%</span>
                </div>
                <div className="flex items-end gap-2 h-32 mb-4">
                  {[60, 75, 55, 85, 70, 90, 80, 95, 88, 100, 92, 98].map((h, i) => (
                    <div key={i} className="flex-1 rounded-t bg-(--primary) opacity-70" style={{ height: `${h}%` }} />
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[{ label: "Sessions", value: "124k" }, { label: "Conversion", value: "3.8%" }, { label: "Revenue", value: "$48k" }].map((m) => (
                    <div key={m.label} className="rounded-lg bg-(--muted) p-3 text-center">
                      <p className="text-lg font-bold text-(--fg)">{m.value}</p>
                      <p className="text-xs text-(--muted-fg)">{m.label}</p>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Feature 2: Integrations — visual left, text right */}
        <section className="py-16 lg:py-20 bg-(--muted)">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="rounded-2xl bg-(--card) border border-(--border) p-6 card-shadow order-1 lg:order-none"
              >
                <p className="text-sm font-semibold text-(--fg) mb-4">100+ integrations available</p>
                <div className="flex flex-wrap gap-2">
                  {["Billing", "Chat", "Repositories", "Docs", "Issues", "Design", "CRM", "Sales", "Automation", "Messaging", "Email", "Analytics", "Product data", "Support", "Planning"].map((name) => (
                    <span key={name} className="rounded-full border border-(--border) bg-(--muted) px-3 py-1 text-xs font-medium text-(--fg)">{name}</span>
                  ))}
                </div>
              </motion.div>
              <motion.div
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-(--accent) px-3 py-1.5 mb-4">
                  <Puzzle size={14} className="text-(--primary)" />
                  <span className="text-xs font-semibold text-(--accent-fg)">Integrations</span>
                </div>
                <h2 className="font-display font-extrabold text-4xl text-(--fg) mb-5">Connect everything in minutes</h2>
                <p className="text-(--muted-fg) leading-relaxed mb-5">
                  Over 100 pre-built integrations mean you spend zero time writing glue code. Connect your CRM, payment provider, support tool, and more with a few clicks.
                </p>
                <ul className="space-y-3">
                  {["No-code integration builder", "Bi-directional data sync", "Real-time webhooks", "Custom API connections"].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-(--fg)">
                      <span className="w-1.5 h-1.5 rounded-full bg-(--primary) shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Feature 3: Automation — text left, visual right */}
        <section className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-(--accent) px-3 py-1.5 mb-4">
                  <Zap size={14} className="text-(--primary)" />
                  <span className="text-xs font-semibold text-(--accent-fg)">Automation</span>
                </div>
                <h2 className="font-display font-extrabold text-4xl text-(--fg) mb-5">Automate the work that slows you down</h2>
                <p className="text-(--muted-fg) leading-relaxed mb-5">
                  Build complex workflows with a visual drag-and-drop builder. Trigger actions based on user events, schedules, or data conditions. No engineering required.
                </p>
                <ul className="space-y-3">
                  {["Visual flow builder", "Conditional logic & branching", "1,000+ trigger events", "Error handling & retry logic"].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-(--fg)">
                      <span className="w-1.5 h-1.5 rounded-full bg-(--primary) shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
              <motion.div
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="rounded-2xl bg-(--card) border border-(--border) p-6 card-shadow"
              >
                <p className="text-sm font-semibold text-(--fg) mb-5">User onboarding workflow</p>
                <div className="space-y-3">
                  {[
                    { label: "Trigger: User signs up", color: "bg-(--primary)" },
                    { label: "Send welcome email", color: "bg-(--primary)" },
                    { label: "Wait 24 hours", color: "bg-(--muted-fg)" },
                    { label: "Check: Completed setup?", color: "bg-(--accent)" },
                    { label: "Send activation nudge", color: "bg-(--primary)" },
                  ].map((step, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${step.color} shrink-0`} />
                      <div className="flex-1 rounded-lg border border-(--border) bg-(--muted) px-3 py-2 text-xs text-(--fg) font-medium">
                        {step.label}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* Feature 4: API — visual left, text right */}
        <section className="py-16 lg:py-20 bg-(--muted)">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: 0.15 }}
                className="rounded-2xl overflow-hidden order-1 lg:order-none"
              >
                <div className="bg-(--p-ink-900) rounded-2xl p-5">
                  <div className="flex items-center gap-1.5 mb-4">
                    <div className="w-3 h-3 rounded-full bg-(--destructive)" />
                    <div className="w-3 h-3 rounded-full bg-(--accent)" />
                    <div className="w-3 h-3 rounded-full bg-(--primary)" />
                    <span className="text-xs text-(--p-ink-300) ml-2">ember-example.ts</span>
                  </div>
                  <pre className="text-sm overflow-x-auto"><code className="text-(--p-accent-400)">{`import { ${SITE_CONFIG.name} } from '@ember/sdk';

const ember = new ${SITE_CONFIG.name}({
  apiKey: process.env.EMBER_API_KEY,
});

// Track events
await ember.track('checkout_completed', {
  userId: user.id,
  revenue: order.total,
  plan: 'growth',
});

// Query analytics
const metrics = await ember.query({
  metric: 'active_users',
  period: '30d',
  groupBy: 'country',
});`}</code></pre>
                </div>
              </motion.div>
              <motion.div
                initial={false}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6 }}
              >
                <div className="inline-flex items-center gap-2 rounded-full bg-(--accent) px-3 py-1.5 mb-4">
                  <Code size={14} className="text-(--primary)" />
                  <span className="text-xs font-semibold text-(--accent-fg)">API & Developer Tools</span>
                </div>
                <h2 className="font-display font-extrabold text-4xl text-(--fg) mb-5">Built API-first, for developers</h2>
                <p className="text-(--muted-fg) leading-relaxed mb-5">
                  A best-in-class developer experience with comprehensive SDKs, a well-documented REST and GraphQL API, and tooling that integrates natively into your existing stack.
                </p>
                <ul className="space-y-3">
                  {["TypeScript & Python SDKs", "REST & GraphQL APIs", "Webhook support & event streams", "OpenAPI spec & Postman collection"].map((item) => (
                    <li key={item} className="flex items-center gap-2 text-sm text-(--fg)">
                      <span className="w-1.5 h-1.5 rounded-full bg-(--primary) shrink-0" />
                      {item}
                    </li>
                  ))}
                </ul>
              </motion.div>
            </div>
          </div>
        </section>

        {/* All Features Grid */}
        <section className="py-16 lg:py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={false}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center mb-10"
            >
              <h2 className="font-display font-extrabold text-3xl text-(--fg) mb-3">Everything you need</h2>
              <p className="text-(--muted-fg)">12 powerful modules, all included on every plan.</p>
            </motion.div>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {ALL_FEATURES.map((feature, i) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={feature.label}
                    initial={false}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.4, delay: i * 0.04 }}
                    className="rounded-xl border border-(--border) bg-(--card) p-4 flex items-center gap-3 card-shadow"
                  >
                    <div className="w-8 h-8 rounded-lg bg-(--accent) flex items-center justify-center shrink-0">
                      <Icon size={16} className="text-(--primary)" />
                    </div>
                    <span className="text-sm font-medium text-(--fg)">{feature.label}</span>
                  </motion.div>
                );
              })}
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
