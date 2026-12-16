"use client";

import { motion } from "motion/react";
import { Quote } from "lucide-react";
import { fadeUp, stagger, VIEWPORT } from "@/lib/motion";
import { TESTIMONIALS } from "@/lib/site";
import { Avatar } from "@/components/ui/avatar";

export function SocialProof() {
  return (
    <section className="bg-[var(--bg-base)]" style={{ paddingTop: 'clamp(3rem, 6vh, 8rem)', paddingBottom: 'clamp(3rem, 6vh, 8rem)' }}>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Header */}
        <motion.div
          variants={stagger(0.1)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
          className="text-center mb-14"
        >
          <motion.p variants={fadeUp} className="text-xs font-semibold uppercase tracking-widest text-[var(--brand-accent-text)] mb-3">
            Customer stories
          </motion.p>
          <motion.h2 variants={fadeUp} className="text-3xl md:text-4xl font-bold text-[var(--text-primary)] tracking-tight">
            Teams who switched don&apos;t go back
          </motion.h2>
          <motion.p variants={fadeUp} className="mt-4 text-sm text-[var(--text-tertiary)]">
            Sample testimonials. These people and companies are invented.
          </motion.p>
        </motion.div>

        {/* Testimonial grid */}
        <motion.div
          variants={stagger(0.08)}
          initial="hidden"
          whileInView="visible"
          viewport={VIEWPORT}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.name}
              variants={fadeUp}
              whileHover={{ y: -2, transition: { type: "spring", stiffness: 400, damping: 25 } }}
              className={`rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] p-6 relative ${
                i === 0 ? "md:col-span-2 border-[var(--brand-accent-solid)]/30 bg-[var(--brand-accent-subtle)]" : ""
              }`}
            >
              <Quote
                size={20}
                className="text-[var(--brand-accent-text)] opacity-40 mb-4"
                aria-hidden="true"
              />
              <p className={`leading-relaxed mb-6 ${i === 0 ? "text-base text-[var(--text-primary)]" : "text-sm text-[var(--text-secondary)]"}`}>
                &ldquo;{t.quote}&rdquo;
              </p>
              <div className="flex items-center gap-3">
                <Avatar
                  initials={t.avatar}
                  size="sm"
                  color={
                    ["var(--p-accent-600)", "var(--viz-teal)", "var(--viz-amber)", "var(--viz-berry)"][i % 4]
                  }
                />
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">{t.name}</p>
                  <p className="text-xs text-[var(--text-tertiary)]">
                    {t.role} · {t.company}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
