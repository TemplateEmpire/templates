"use client";

/*
 * Hero signature card — "Campaign launch" choreography.
 *
 * A deterministic autoplay-once sequence that runs on viewport entry and
 * HOLDS its final state (same behavioural contract as LaunchDayShowcase):
 * never reverses, re-entry holds final state, and prefers-reduced-motion
 * renders the resolved final state on mount.
 *
 * Five stages (~4.2s): subject + audience fade up → pre-flight checks tick
 * on → launch button glow ring → button press + ripple + label morph to
 * "Campaign live" → success line fades in + live pulse.
 *
 * DEMO_CONTENT: the pre-flight checks are composer-workflow steps (audience
 * synced, links checked, …) — deliberately NOT SPF/DKIM/DMARC, which were
 * removed earlier as unsubstantiated email-auth claims a developer can't make
 * unedited. The 892 contacts / 12 opens-min figures are fictional fixtures.
 */

import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";
import { Check, Send } from "lucide-react";
import { SITE_CONFIG } from "@/config/site";

const PREFLIGHT = ["Audience synced", "Links checked", "Preview built", "Schedule set"] as const;

const SPRING = { type: "spring" as const, stiffness: 280, damping: 24 };

export function HeroLaunchCard() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.35 });
  const reduced = useReducedMotion();
  const [stage, setStage] = useState(0);

  useEffect(() => {
    // Reduced-motion users get the resolved final state (derived below) and
    // skip the timeline entirely. setState only happens inside async timeout
    // callbacks — never synchronously in the effect body.
    if (reduced || !inView) return;
    const timers = [
      setTimeout(() => setStage(1), 800), // pre-flight ticks
      setTimeout(() => setStage(2), 1600), // button glow ring
      setTimeout(() => setStage(3), 2400), // launch (press + ripple + morph)
      setTimeout(() => setStage(4), 3400), // success line
      setTimeout(() => setStage(5), 3700), // live pulse + hold
    ];
    return () => timers.forEach(clearTimeout);
  }, [inView, reduced]);

  // prefers-reduced-motion → hold the final state on mount.
  const displayStage = reduced ? 5 : stage;
  const started = inView || reduced;
  const launched = displayStage >= 3;

  return (
    <motion.div
      ref={ref}
      initial={false}
      animate={{ opacity: 1, y: 0 }}
      transition={{ ...SPRING, delay: 0.4 }}
      className="relative mx-auto max-w-2xl"
    >
      <div className="relative rounded-2xl bg-(--card)/80 backdrop-blur-md border border-(--border)/50 card-shadow-premium overflow-hidden">
        {/* Operator chrome row */}
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-(--border)/60 bg-(--muted)/60">
          <div className="flex items-center gap-3">
            <div className="flex gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-(--destructive)/60" />
              <div className="w-2.5 h-2.5 rounded-full bg-(--status-bounced)/70" />
              <div className="w-2.5 h-2.5 rounded-full bg-(--status-clicked)/80" />
            </div>
            <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-(--muted-fg)">
              {SITE_CONFIG.name}.app · launch
            </span>
          </div>
          <span className="font-mono text-[10px] text-(--muted-fg)">new campaign</span>
        </div>

        {/* Body */}
        <div className="relative p-5 sm:p-6">
          {/* Subject + audience */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={started ? { opacity: 1, y: 0 } : {}}
            transition={SPRING}
            className="space-y-3"
          >
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.1em] text-(--muted-fg) mb-1">Subject</p>
              <p className="text-sm sm:text-base font-medium text-(--fg)">Spring drop: first look, 24h early</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-[10px] uppercase tracking-[0.1em] text-(--muted-fg)">Audience</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-(--primary)/10 border border-(--primary)/20 px-2.5 py-0.5 text-xs font-medium text-(--primary)">
                VIP customers · 892 contacts
              </span>
            </div>
          </motion.div>

          {/* Pre-flight checks */}
          <div className="mt-5 flex flex-wrap gap-x-4 gap-y-2">
            {PREFLIGHT.map((label, i) => (
              <motion.span
                key={label}
                initial={{ opacity: 0 }}
                animate={displayStage >= 1 ? { opacity: 1 } : {}}
                transition={{ delay: reduced ? 0 : i * 0.12, duration: 0.25 }}
                className="inline-flex items-center gap-1.5 text-xs text-(--muted-fg)"
              >
                <Check size={13} className="text-(--severity-success)" aria-hidden="true" />
                {label}
              </motion.span>
            ))}
          </div>

          {/* Launch button */}
          <div className="relative mt-6 flex justify-center">
            {/* Glow ring (pre-launch pulse) */}
            {displayStage >= 2 && !launched && (
              <motion.span
                aria-hidden="true"
                className="absolute inset-0 rounded-full"
                style={{ boxShadow: "0 0 0 0 var(--glow-primary)" }}
                animate={{ boxShadow: ["0 0 0 0 var(--glow-strong)", "0 0 0 12px transparent"] }}
                transition={{ duration: 1.2, repeat: Infinity, ease: "easeOut" }}
              />
            )}
            {/* Ripple eruption on launch */}
            {launched && !reduced && (
              <motion.span
                aria-hidden="true"
                className="absolute left-1/2 top-1/2 h-10 w-10 -translate-x-1/2 -translate-y-1/2 rounded-full bg-(--primary)/30"
                initial={{ scale: 0, opacity: 0.6 }}
                animate={{ scale: 14, opacity: 0 }}
                transition={{ duration: 0.7, ease: "easeOut" }}
              />
            )}
            <motion.div
              animate={launched ? { scale: [0.96, 1] } : { scale: 1 }}
              transition={{ duration: 0.4, ...SPRING }}
              className={`relative z-10 inline-flex items-center gap-2 rounded-full px-6 h-11 text-sm font-semibold shadow-[0_0_24px_var(--glow-primary)] ${
                launched
                  // Darken the success green ~38% toward black so white text
                  // clears WCAG AA 4.5:1 (raw --severity-success at L≈0.72 gave
                  // white only 2.3:1). color-mix derives from the token, so a
                  // developer re-hueing the success ramp keeps the contrast fix.
                  ? "bg-[color-mix(in_oklch,var(--severity-success),#000_38%)] text-white"
                  : "bg-(--primary) text-(--primary-fg)"
              }`}
            >
              {launched ? (
                <>
                  <Check size={16} aria-hidden="true" />
                  Campaign live
                </>
              ) : (
                <>
                  <Send size={15} aria-hidden="true" />
                  Launch campaign
                </>
              )}
            </motion.div>
          </div>

          {/* Success line */}
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={displayStage >= 4 ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.3 }}
            className="mt-5 flex items-center justify-center gap-2 font-mono text-xs text-(--muted-fg)"
            aria-hidden={displayStage < 4}
          >
            <span className="relative flex h-1.5 w-1.5">
              {displayStage >= 5 && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-(--severity-success) opacity-75" />
              )}
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-(--severity-success)" />
            </span>
            Campaign live · 892 contacts · 12 opens/min
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
