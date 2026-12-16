"use client";

import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fadeUp, stagger, VIEWPORT } from "@/lib/motion";
import { TextSheen } from "@/components/ui/text-sheen";
import { AmbientGlow } from "@/components/ui/ambient-glow";

export function CtaBanner() {
  return (
    <section className="relative overflow-hidden bg-[var(--bg-deep)]" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      {/* Glow — WebGL dark mode, CSS fallback light mode */}
      <div className="hidden dark:block absolute inset-0 z-0">
        <AmbientGlow
          color={[0.36, 0.22, 0.93]}
          centre={[0.5, 0.5]}
          radius={[0.5, 0.45]}
          intensity={0.2}
          transparent
        />
      </div>
      <div
        aria-hidden="true"
        className="dark:hidden pointer-events-none absolute inset-0 flex items-center justify-center"
      >
        <div
          className="h-[360px] w-[560px] rounded-full blur-3xl opacity-20"
          style={{ backgroundImage: "radial-gradient(ellipse, var(--brand-accent-solid) 0%, var(--brand-teal) 100%)" }}
        />
      </div>

      <div className="relative mx-auto max-w-3xl px-4 sm:px-6 text-center">
        <motion.div
          variants={stagger(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
        >
          <motion.div variants={fadeUp}>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--brand-accent-solid)]/30 bg-[var(--brand-accent-subtle)] px-3 py-1 text-xs font-medium text-[var(--brand-accent-text)] mb-6">
              <Zap size={10} strokeWidth={3} />
              Free forever for small teams
            </span>
          </motion.div>

          <motion.h2
            variants={fadeUp}
            className="text-4xl md:text-5xl font-bold text-[var(--text-primary)] tracking-tight mb-4"
          >
            <TextSheen text="Start shipping faster today" />
          </motion.h2>

          <motion.p
            variants={fadeUp}
            className="text-base text-[var(--text-secondary)] mb-8 max-w-lg mx-auto leading-relaxed"
          >
            Set up in 2 minutes. Import from Jira in one click. Your team will wonder why you waited.
          </motion.p>

          <motion.div
            variants={fadeUp}
            className="flex flex-wrap items-center justify-center gap-3"
          >
            <Button size="xl" asChild>
              <Link href="/register/">
                Create your workspace
                <ArrowRight size={16} />
              </Link>
            </Button>
            <Button variant="outline" size="xl" asChild>
              <Link href="/pricing/">View pricing</Link>
            </Button>
          </motion.div>

          <motion.p
            variants={fadeUp}
            className="mt-6 text-xs text-[var(--text-tertiary)]"
          >
            No credit card · Free up to 5 seats · Cancel anytime
          </motion.p>
        </motion.div>
      </div>
    </section>
  );
}
