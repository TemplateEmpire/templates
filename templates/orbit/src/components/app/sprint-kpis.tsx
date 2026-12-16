"use client";

import { motion } from "motion/react";
import { fadeUp, stagger, VIEWPORT } from "@/lib/motion";

interface SprintKpi {
  label: string;
  value: string | number;
  sub?: string;
  color?: string;
}

interface SprintKpisProps {
  kpis: SprintKpi[];
}

export function SprintKpis({ kpis }: SprintKpisProps) {
  return (
    <motion.div
      variants={stagger(0.07)}
      initial="hidden"
      whileInView="visible"
      viewport={VIEWPORT}
      className="grid grid-cols-2 lg:grid-cols-4 gap-4"
    >
      {kpis.map((kpi) => (
        <motion.div
          key={kpi.label}
          variants={fadeUp}
          className="rounded-xl border border-[var(--border-default)] bg-[var(--bg-surface)] px-5 py-4"
        >
          <p className="text-xs text-[var(--text-secondary)] mb-1.5">{kpi.label}</p>
          <p
            className="text-2xl font-bold tracking-tight"
            style={{ color: kpi.color ?? "var(--text-primary)" }}
          >
            {kpi.value}
          </p>
          {kpi.sub && (
            <p className="text-[10px] text-[var(--text-tertiary)] mt-0.5">{kpi.sub}</p>
          )}
        </motion.div>
      ))}
    </motion.div>
  );
}
