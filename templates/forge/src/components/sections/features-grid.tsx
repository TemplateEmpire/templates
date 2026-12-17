"use client";

/* DEMO_CONTENT */

import { cn } from "@/lib/utils";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { Gauge, Key, Shield, Terminal, Webhook, Zap } from "lucide-react";
import { motion } from "motion/react";
import { SITE_CONFIG } from "@/lib/site-config";

/** Display-only hostname from the configured API base URL. Falls back
 *  to the full base URL if the protocol-strip fails for any reason. */
const API_HOSTNAME = SITE_CONFIG.api.baseUrl.replace(/^https?:\/\//, "").split("/")[0] ?? SITE_CONFIG.api.baseUrl;

/* ------------------------------------------------------------------ */
/*  Clean skeleton visuals — minimal, no clutter                       */
/* ------------------------------------------------------------------ */

const line = "flex items-center gap-2 rounded-lg border border-[var(--border-primary)] bg-[var(--bg-deep)] px-3 py-2 font-mono text-[11px]";

const SkeletonCLI = () => (
  <motion.div initial="initial" whileHover="animate" className="flex h-full flex-col justify-end gap-1.5">
    <motion.div
      variants={{
        initial: { x: 0 },
        animate: { x: 4, transition: { duration: 0.2 } },
      }}
      className={line}
    >
      <span className="text-[var(--text-tertiary)]">$</span>
      <span className="text-[var(--text-secondary)]">{SITE_CONFIG.api.cliCommand} deploy --prod</span>
    </motion.div>
    <motion.div
      variants={{
        initial: { x: 0 },
        animate: { x: -4, transition: { duration: 0.2 } },
      }}
      className={cn(line, "ml-auto w-4/5")}
    >
      <span className="text-[var(--accent-green)]">✓</span>
      <span className="text-[var(--brand-accent)]">{API_HOSTNAME}</span>
      <span className="ml-auto text-[var(--text-tertiary)]">1.2s</span>
    </motion.div>
  </motion.div>
);

const SkeletonKeys = () => (
  <motion.div initial="initial" whileHover="animate" className="flex h-full flex-col justify-end gap-1.5">
    {[
      { key: "fk_live_****4f2a", scope: "read, write" },
      { key: "fk_test_****9b1c", scope: "read" },
    ].map((k, i) => (
      <motion.div
        key={k.key}
        variants={{
          initial: { x: 0 },
          animate: { x: i % 2 === 0 ? 3 : -3, transition: { duration: 0.2 } },
        }}
        className={line}
      >
        <span className="text-[var(--text-tertiary)]">{k.key}</span>
        <span className="ml-auto text-[var(--brand-accent)]">{k.scope}</span>
      </motion.div>
    ))}
  </motion.div>
);

const SkeletonSecurity = () => (
  <motion.div initial="initial" whileHover="animate" className="flex h-full flex-col justify-end gap-1.5">
    {["Continuous monitoring", "RBAC", "Audit trail"].map((label, i) => (
      <motion.div
        key={label}
        variants={{
          initial: { x: 0 },
          animate: { x: i % 2 === 0 ? 4 : -4, transition: { duration: 0.2 } },
        }}
        className={line}
      >
        <span className="text-[var(--text-secondary)]">{label}</span>
        <span className="ml-auto flex items-center gap-1.5">
          <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-green)]" />
        </span>
      </motion.div>
    ))}
  </motion.div>
);

const SkeletonMetrics = () => {
  const first = { initial: { x: 20, rotate: -5 }, hover: { x: 0, rotate: 0 } };
  const second = { initial: { x: -20, rotate: 5 }, hover: { x: 0, rotate: 0 } };
  return (
    <motion.div initial="initial" whileHover="hover" className="flex h-full items-center justify-center gap-3">
      <motion.div
        variants={first}
        className="flex flex-col items-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-deep)] px-4 py-3"
      >
        <p className="font-mono text-lg font-bold text-[var(--accent-green)]">18ms</p>
        <p className="text-[10px] text-[var(--text-tertiary)]">p50</p>
      </motion.div>
      <motion.div className="relative z-10 flex flex-col items-center rounded-xl border border-[var(--brand-accent)]/20 bg-[var(--bg-deep)] px-5 py-4 shadow-[0_0_20px_var(--brand-glow)]">
        <p className="font-mono text-2xl font-bold text-[var(--brand-accent)]">61ms</p>
        <p className="text-[10px] text-[var(--text-tertiary)]">p95</p>
      </motion.div>
      <motion.div
        variants={second}
        className="flex flex-col items-center rounded-xl border border-[var(--border-primary)] bg-[var(--bg-deep)] px-4 py-3"
      >
        <p className="font-mono text-lg font-bold text-[var(--brand-accent)]">142ms</p>
        <p className="text-[10px] text-[var(--text-tertiary)]">p99</p>
      </motion.div>
    </motion.div>
  );
};

const SkeletonWebhooks = () => (
  <motion.div initial="initial" whileHover="animate" className="flex h-full flex-col justify-end gap-1.5">
    {[
      { name: "user.created", ms: "2ms", ok: true },
      { name: "invoice.paid", ms: "4ms", ok: true },
      { name: "deploy.started", ms: "-", ok: false },
    ].map((evt, i) => (
      <motion.div
        key={evt.name}
        variants={{
          initial: { x: 0 },
          animate: { x: i % 2 === 0 ? 4 : -4, transition: { duration: 0.2 } },
        }}
        className={line}
      >
        <span className={cn("h-1.5 w-1.5 rounded-full", evt.ok ? "bg-[var(--accent-green)]" : "bg-[var(--p-amber-400)]")} />
        <span className="text-[var(--text-secondary)]">{evt.name}</span>
        <span className="ml-auto text-[var(--text-tertiary)]">{evt.ms}</span>
      </motion.div>
    ))}
  </motion.div>
);

const SkeletonEdge = () => (
  <motion.div initial="initial" whileHover="animate" className="flex h-full flex-col justify-end gap-1.5">
    {[
      { name: "US East", ms: "12ms", load: 38 },
      { name: "EU West", ms: "18ms", load: 27 },
      { name: "AP SE", ms: "24ms", load: 18 },
    ].map((r, i) => (
      <motion.div
        key={r.name}
        variants={{
          initial: { x: 0 },
          animate: { x: 6, transition: { duration: 0.2, delay: i * 0.05 } },
        }}
        className={line}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-[var(--accent-green)]" />
        <span className="w-16 text-[var(--text-secondary)]">{r.name}</span>
        <div className="flex-1 h-1 rounded-full bg-[var(--bg-surface)]">
          <div className="h-1 rounded-full bg-[var(--brand-accent)]/40" style={{ width: `${r.load}%` }} />
        </div>
        <span className="font-mono text-[var(--text-tertiary)]">{r.ms}</span>
      </motion.div>
    ))}
  </motion.div>
);

const SkeletonObservability = () => (
  <motion.div initial="initial" whileHover="animate" className="flex h-full flex-col justify-end gap-1.5">
    {[
      { level: "INFO", msg: "Request completed", ms: "18ms" },
      { level: "WARN", msg: "Rate limit at 80%", ms: "-" },
      { level: "INFO", msg: "Webhook delivered", ms: "2ms" },
    ].map((log, i) => (
      <motion.div
        key={log.msg}
        variants={{
          initial: { x: 0 },
          animate: { x: i % 2 === 0 ? 4 : -4, transition: { duration: 0.2 } },
        }}
        className={line}
      >
        <span
          className={cn(
            "rounded px-1 font-mono text-[9px] font-bold",
            log.level === "INFO"
              ? "bg-[var(--accent-green)]/10 text-[var(--accent-green)]"
              : "bg-[var(--accent-amber)]/10 text-[var(--accent-amber)]",
          )}
        >
          {log.level}
        </span>
        <span className="text-[var(--text-secondary)]">{log.msg}</span>
        <span className="ml-auto text-[var(--text-tertiary)]">{log.ms}</span>
      </motion.div>
    ))}
  </motion.div>
);

/* ------------------------------------------------------------------ */
/*  Grid items — 3+2+2 = 7 cards, clean rectangle                     */
/* ------------------------------------------------------------------ */

const items = [
  {
    title: "CLI & SDK",
    description: "Type-safe SDKs for TypeScript, Python, Go, and Rust.",
    header: <SkeletonCLI />,
    className: "md:col-span-1",
    icon: <Terminal className="h-4 w-4 text-[var(--brand-accent)]" />,
  },
  {
    title: "API Key Management",
    description: "Granular scopes, copy/reveal controls, and instant revocation.",
    header: <SkeletonKeys />,
    className: "md:col-span-1",
    icon: <Key className="h-4 w-4 text-[var(--brand-accent)]" />,
  },
  {
    title: "Enterprise Security",
    description: "Audit trails, RBAC, and access reviews to support your SOC 2 programme.",
    header: <SkeletonSecurity />,
    className: "md:col-span-1",
    icon: <Shield className="h-4 w-4 text-[var(--brand-accent)]" />,
  },
  {
    title: "Performance Monitoring",
    description: "Real-time latency, throughput, and error-rate dashboards.",
    header: <SkeletonMetrics />,
    className: "md:col-span-2",
    icon: <Gauge className="h-4 w-4 text-[var(--brand-accent)]" />,
  },
  {
    title: "Real-time Webhooks",
    description: "Reliable delivery with retries, signatures, and failed-event retry controls.",
    header: <SkeletonWebhooks />,
    className: "md:col-span-1",
    icon: <Webhook className="h-4 w-4 text-[var(--brand-accent)]" />,
  },
  {
    title: "Edge Deployment",
    description: "Run at 18 edge regions worldwide with automatic failover. Regional traffic breakdowns in Analytics.",
    header: <SkeletonEdge />,
    className: "md:col-span-2",
    icon: <Zap className="h-4 w-4 text-[var(--brand-accent)]" />,
  },
  {
    title: "Observability",
    description: "Structured logs, regional traffic views, and error-rate dashboards.",
    header: <SkeletonObservability />,
    className: "md:col-span-1",
    icon: <Gauge className="h-4 w-4 text-[var(--brand-accent)]" />,
  },
];

/* ------------------------------------------------------------------ */
/*  Section                                                            */
/* ------------------------------------------------------------------ */

export function FeaturesGrid() {
  return (
    <section
      className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8"
      style={{
        paddingTop: "var(--space-section-y)",
        paddingBottom: "var(--space-section-y)",
      }}
    >
      <div className="text-center" style={{ marginBottom: "clamp(2rem, 4vh, 4rem)" }}>
        <p className="text-sm font-medium text-[var(--brand-accent)]">Platform</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[var(--text-primary)] sm:text-4xl">
          The full surface area of a <span className="text-[var(--brand-accent)]">premium dev platform</span>
        </h2>
        <p className="mx-auto mt-4 max-w-2xl text-base text-[var(--text-secondary)]">
          From the first API key to a multi-region rollout, each layer is styled to look as sharp as the product it powers.
        </p>
      </div>

      <BentoGrid className="md:auto-rows-[18rem]">
        {items.map((item, i) => (
          <BentoGridItem
            key={i}
            title={item.title}
            description={item.description}
            header={item.header}
            className={item.className}
            icon={item.icon}
          />
        ))}
      </BentoGrid>
    </section>
  );
}
