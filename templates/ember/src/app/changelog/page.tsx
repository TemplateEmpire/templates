"use client";

import { motion } from "motion/react";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { SITE_CONFIG } from "@/config/site";

interface ChangeEntry {
  type: "added" | "improved" | "fixed";
  text: string;
}

interface ChangelogEntry {
  version: string;
  date: string;
  changes: ChangeEntry[];
}

const ENTRIES: ChangelogEntry[] = [
  {
    version: "v1.2.0",
    date: "Mar 5, 2026",
    changes: [
      { type: "added", text: "Automations builder UI with drag-and-drop workflow editor" },
      { type: "added", text: "15 new integrations including billing and CRM connectors" },
      { type: "added", text: "Workflow templates library with 30+ pre-built automations" },
      { type: "improved", text: "Dashboard load time improved by 40% via optimized queries" },
      { type: "fixed", text: "Memory leak in analytics charts causing slowdowns over time" },
    ],
  },
  {
    version: "v1.1.0",
    date: "Feb 15, 2026",
    changes: [
      { type: "added", text: "Redesigned analytics dashboard with new information architecture" },
      { type: "added", text: "6 new chart types: waterfall, sankey, heatmap, and more" },
      { type: "added", text: "CSV and PDF export for all analytics reports" },
      { type: "added", text: "Custom date range picker with comparison periods" },
      { type: "fixed", text: "Timezone handling bug affecting customers in UTC+ regions" },
    ],
  },
  {
    version: "v1.0.5",
    date: "Feb 1, 2026",
    changes: [
      { type: "fixed", text: "Critical authentication bug affecting SSO login flow" },
      { type: "improved", text: "API response times reduced by 60ms on average" },
      { type: "added", text: "Updated developer documentation with code examples" },
      { type: "added", text: "Rate limiting headers (X-RateLimit-*) on all API responses" },
      { type: "fixed", text: "Security patches for CVE-2026-001" },
    ],
  },
  {
    version: "v1.0.0",
    date: "Jan 15, 2026",
    changes: [
      { type: "added", text: `Initial public release of the ${SITE_CONFIG.name} platform` },
      { type: "added", text: "REST and GraphQL API with comprehensive documentation" },
      { type: "added", text: "25 built-in integrations across CRM, payments, and communication" },
      { type: "added", text: "Team collaboration features including roles and permissions" },
      { type: "added", text: "Custom domains support with automatic SSL provisioning" },
    ],
  },
  {
    version: "v0.9.0",
    date: "Dec 2025",
    changes: [
      { type: "added", text: "Public beta launch with invite-only access" },
      { type: "added", text: "Core analytics features: events, funnels, and retention" },
      { type: "added", text: "Basic integrations supporting 10 popular apps" },
      { type: "added", text: "Invite-only beta access program for early adopters" },
      { type: "added", text: "Performance benchmarks showing sub-100ms event ingestion" },
    ],
  },
];

export default function ChangelogPage() {
  return (
    <>
      <Navbar />
      <main id="main-content">
        {/* Hero */}
        <section className="py-16 lg:py-20 text-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div initial={false} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <h1 className="font-display font-extrabold text-5xl text-(--fg) tracking-tight mb-4">Changelog</h1>
              <p className="text-xl text-(--muted-fg) max-w-xl mx-auto">
                Every update, improvement, and fix, documented so you always know what is new.
              </p>
            </motion.div>
          </div>
        </section>

        {/* Timeline */}
        <section className="pb-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6">
            <div className="relative">
              {/* Vertical line */}
              <div className="absolute left-5 top-0 bottom-0 w-px bg-(--border)" />
              <div className="space-y-10">
                {ENTRIES.map((entry, i) => (
                  <motion.div
                    key={entry.version}
                    initial={false}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                    className="relative pl-14"
                  >
                    {/* Dot */}
                    <div className="absolute left-0 top-1 w-11 h-11 rounded-full bg-(--card) border-2 border-(--primary) flex items-center justify-center">
                      <div className="w-3 h-3 rounded-full bg-(--primary)" />
                    </div>

                    <div className="rounded-xl border border-(--border) bg-(--card) p-6 card-shadow">
                      <div className="flex flex-wrap items-center gap-3 mb-4">
                        <Badge variant="primary" className="font-mono text-sm px-3 py-1">{entry.version}</Badge>
                        <span className="text-sm text-(--muted-fg)">{entry.date}</span>
                      </div>
                      <ul className="space-y-2.5">
                        {entry.changes.map((change, j) => (
                          <li key={j} className="flex items-start gap-2.5 text-sm">
                            {change.type === "fixed" ? (
                              <span className="text-(--severity-info) font-bold shrink-0 mt-0.5 w-4 text-center">×</span>
                            ) : (
                              <span className="text-severity-success font-bold shrink-0 mt-0.5 w-4 text-center">+</span>
                            )}
                            <span className="text-(--fg)">{change.text}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
