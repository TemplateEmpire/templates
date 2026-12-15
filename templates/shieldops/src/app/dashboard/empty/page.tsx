"use client";

/* ── DEMO CONTENT ──────────────────────────────────────────────────
 * This page contains sample content for demonstration purposes.
 * The live-monitor metrics (events scanned, rules active, uptime),
 * the "no active threats" all-clear posture, and the CHECKLIST copy
 * are illustrative placeholders. Replace them with real dashboard
 * data and your own empty-state messaging before publishing.
 * ─────────────────────────────────────────────────────────────── */

import { MotionDiv, MotionSection } from "@/lib/motion";
import { Shield, CheckCircle2, Activity, Zap } from "lucide-react";
import Link from "next/link";
import { SITE_CONFIG } from "@/config/site";

const CHECKLIST = [
  "No active threats detected",
  "All systems operating normally",
  "Last scan: just now",
  "Compliance status: clean",
];

export default function EmptyStatePage() {
  return (
    <MotionSection
      initial={{}}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex flex-col items-center justify-center min-h-[calc(100dvh-4rem)] p-8 text-center"
    >
      {/* Animated shield */}
      <div className="relative mb-10">
        {/* Outer pulse rings */}
        <MotionDiv
          animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0, 0.3] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          className="absolute inset-0 rounded-full bg-safe/20"
          style={{ margin: "-20px" }}
        />
        <MotionDiv
          animate={{ scale: [1, 1.6, 1], opacity: [0.15, 0, 0.15] }}
          transition={{ duration: 3, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
          className="absolute inset-0 rounded-full bg-safe/10"
          style={{ margin: "-36px" }}
        />

        {/* Shield container */}
        <MotionDiv
          initial={{ scale: 0, rotate: -15 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 18, delay: 0.2 }}
          className="relative w-28 h-28 rounded-3xl bg-safe/10 border border-safe/30 flex items-center justify-center"
        >
          <MotionDiv
            animate={{ scale: [1, 1.06, 1] }}
            transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <Shield className="h-14 w-14 text-safe" strokeWidth={1.5} />
          </MotionDiv>

          {/* Checkmark badge */}
          <MotionDiv
            initial={{ scale: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.7, type: "spring", stiffness: 260, damping: 20 }}
            className="absolute -bottom-3 -right-3 h-9 w-9 rounded-full bg-surface-1 border border-safe/40 flex items-center justify-center"
          >
            <CheckCircle2 className="h-5 w-5 text-safe" />
          </MotionDiv>
        </MotionDiv>
      </div>

      {/* Heading */}
      <MotionDiv
        initial={{ y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4 }}
        className="mb-3"
      >
        <h1 className="text-2xl font-bold text-foreground">No Threats Detected</h1>
        <p className="text-sm text-muted-foreground mt-1 max-w-sm">
          Your environment is clean. {SITE_CONFIG.name} is actively monitoring{" "}
          <span className="text-safe font-medium">all endpoints</span> in real time.
        </p>
      </MotionDiv>

      {/* Status checklist */}
      <MotionDiv
        initial={{ y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.55 }}
        className="mt-8 mb-10 grid gap-2"
      >
        {CHECKLIST.map((item, i) => (
          <MotionDiv
            key={item}
            initial={{ x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.65 + i * 0.08 }}
            className="flex items-center gap-2.5 text-sm text-muted-foreground"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-safe shrink-0" />
            {item}
          </MotionDiv>
        ))}
      </MotionDiv>

      {/* Live activity strip */}
      <MotionDiv
        initial={{ y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1 }}
        className="w-full max-w-sm rounded-xl border border-border bg-surface-1 p-4 mb-8"
      >
        <div className="flex items-center gap-2 mb-3">
          <Activity className="h-4 w-4 text-info" />
          <span className="text-xs font-semibold text-info uppercase tracking-wider">Live Monitor</span>
          <span className="ml-auto flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-2 w-2 rounded-full bg-safe opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-safe" />
          </span>
        </div>
        <div className="space-y-1.5 font-mono text-[11px] text-muted-foreground">
          <div className="flex justify-between">
            <span>Events scanned</span>
            <span className="text-foreground/80">48,291</span>
          </div>
          <div className="flex justify-between">
            <span>Threats blocked</span>
            <span className="text-safe">0</span>
          </div>
          <div className="flex justify-between">
            <span>Rules active</span>
            <span className="text-foreground/80">2,847</span>
          </div>
          <div className="flex justify-between">
            <span>Uptime</span>
            <span className="text-safe">99.9%</span>
          </div>
        </div>
      </MotionDiv>

      {/* CTA buttons */}
      <MotionDiv
        initial={{}}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1 }}
        className="flex flex-wrap gap-3 justify-center"
      >
        <Link
          href="/dashboard/threat-feed/"
          className="inline-flex items-center gap-2 rounded-lg bg-surface-2 border border-border px-4 py-2 text-sm font-medium hover:bg-surface-3 transition-colors"
        >
          <Zap className="h-4 w-4 text-warning" />
          View Threat Feed
        </Link>
        <Link
          href="/dashboard/"
          className="inline-flex items-center gap-2 rounded-lg bg-safe/10 border border-safe/30 px-4 py-2 text-sm font-medium text-safe hover:bg-safe/20 transition-colors"
        >
          <Shield className="h-4 w-4" />
          Security Overview
        </Link>
      </MotionDiv>
    </MotionSection>
  );
}

