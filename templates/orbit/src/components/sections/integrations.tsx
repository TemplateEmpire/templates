"use client";

import { motion } from "motion/react";
import { GitBranch, MessageSquare, PenSquare, Activity, Layers } from "lucide-react";
import { fadeUp, stagger, VIEWPORT } from "@/lib/motion";
import { INTEGRATIONS } from "@/lib/site";

const CATEGORY_ICONS = {
  code: GitBranch,
  comms: MessageSquare,
  design: PenSquare,
  docs: Layers,
  video: Activity,
  monitoring: Activity,
  support: MessageSquare,
} as const;

export function Integrations() {
  return (
    <section className="bg-[var(--bg-deep)]" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <motion.div
          variants={stagger(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
          className="text-center mb-12"
        >
          <motion.p variants={fadeUp} className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)] mb-3">
            Plays well with your stack
          </motion.p>
          <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-[var(--text-primary)] tracking-tight">
            Connect everything you already use
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-3 text-sm text-[var(--text-secondary)] max-w-md mx-auto">
            8 integrations at launch. 40+ on the roadmap. Wiring up your existing tools takes minutes, not sprints.
          </motion.p>
        </motion.div>

        {/* Integration tiles */}
        <motion.div
          variants={stagger(0.06)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
          className="grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-2xl mx-auto"
        >
          {INTEGRATIONS.map((integration) => {
            const Icon = CATEGORY_ICONS[integration.category as keyof typeof CATEGORY_ICONS] ?? Layers;
            return (
              <motion.div
                key={integration.name}
                variants={fadeUp}
                whileHover={{ scale: 1.04, transition: { type: "spring", stiffness: 400, damping: 20 } }}
                className="flex flex-col items-center gap-2 rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-5 hover:border-[var(--brand-accent-solid)]/40 hover:bg-[var(--bg-elevated)] transition-colors cursor-default"
              >
                <div className="h-9 w-9 flex items-center justify-center rounded-lg bg-[var(--bg-overlay)] text-[var(--text-secondary)]">
                  <Icon size={18} strokeWidth={1.75} />
                </div>
                <span className="text-xs font-medium text-[var(--text-secondary)]">{integration.name}</span>
              </motion.div>
            );
          })}
        </motion.div>

        {/* Bottom note */}
        <motion.p
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
          className="text-center text-xs text-[var(--text-tertiary)] mt-8"
        >
          All integrations available on Free tier · No API key required for most connectors
        </motion.p>
      </div>
    </section>
  );
}
