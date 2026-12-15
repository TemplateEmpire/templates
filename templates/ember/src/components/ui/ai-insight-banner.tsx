"use client";

import { motion } from "motion/react";
import { Sparkles, ArrowRight } from "lucide-react";
import { TextScramble } from "@/components/ui/text-scramble";
import { BorderGlow } from "@/components/ui/border-glow";
import { AIDisclosure } from "@/components/ui/ai-disclosure";
import Link from "next/link";
import { useSyncExternalStore } from "react";
import { SITE_CONFIG } from "@/config/site";

const subscribe = () => () => {};
const getSnapshot = () => true;
const getServerSnapshot = () => false;

export function AiInsightBanner() {
  const mounted = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <BorderGlow glowColor="var(--glow-banner)">
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="relative overflow-hidden rounded-xl bg-(--card) border border-(--border) p-5 sm:p-6 card-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6"
      >
        {/* Animated background glow */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-(--primary)/10 rounded-full blur-3xl pointer-events-none translate-x-1/3 -translate-y-1/2" />
        
        <div className="flex gap-4 items-start sm:items-center max-w-3xl relative z-10">
          <div className="w-10 h-10 rounded-lg bg-(--primary)/10 text-(--primary) flex items-center justify-center shrink-0 border border-(--primary)/20 shadow-[0_0_15px_var(--glow-halo-soft)]">
            <Sparkles size={18} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-(--fg) mb-1 font-display flex items-center gap-2">
              {SITE_CONFIG.name} AI Intelligence
              <AIDisclosure variant="badge" />
              <span className="w-2 h-2 rounded-full bg-severity-success animate-pulse" />
            </h3>
            <p className="text-sm text-(--muted-fg) leading-relaxed">
              {mounted ? (
                <TextScramble charset="alphanumeric" speed={50}>
                  Revenue velocity is up 12% week-over-week. We noticed a 4% drop in active sessions early this morning. Suggest triggering the ‘Win-Back’ automation sequence to re-engage segment.
                </TextScramble>
              ) : (
                "Analyzing workspace telemetry..."
              )}
            </p>
          </div>
        </div>

        <motion.div
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          className="relative z-10 shrink-0 w-full sm:w-auto"
        >
          <Link
            href="/dashboard/automations/"
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-(--fg) text-(--bg) text-sm font-medium hover:bg-(--muted-fg) transition-colors w-full sm:w-auto"
          >
            Review Campaign
            <ArrowRight size={16} />
          </Link>
        </motion.div>
      </motion.div>
    </BorderGlow>
  );
}
