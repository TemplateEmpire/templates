"use client";

import { useRef, useEffect, useState } from "react";
import { motion, useInView } from "motion/react";
import { agents } from "@/lib/mock-data";
import { Activity, AlertCircle, CheckCircle2, Clock } from "lucide-react";
import { smoothTransition } from "@/lib/animations";
import { STAGGER } from "@/lib/tokens";

/** Animate a number from 0 to target on mount/in-view */
function AnimatedValue({ value }: { value: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const target = value;
    const duration = 600;
    const start = performance.now();
    let rafId: number;
    function tick(now: number) {
      const t = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - t, 3); // easeOutCubic
      setDisplay(Math.round(eased * target));
      if (t < 1) rafId = requestAnimationFrame(tick);
    }
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [inView, value]);

  return <span ref={ref}>{display}</span>;
}

export function MetricsRow() {
  const running = agents.filter((a) => a.status === "running").length;
  const errors = agents.filter((a) => a.status === "error").length;
  const idle = agents.filter((a) => a.status === "idle").length;
  const totalTokens = agents.reduce((sum, a) => sum + a.tokensUsed, 0);

  const METRICS = [
    {
      label: "Total agents",
      value: agents.length,
      numericValue: agents.length as number | undefined,
      Icon: Activity,
      color: "text-(--text-secondary)",
    },
    {
      label: "Running",
      value: running,
      numericValue: running as number | undefined,
      Icon: CheckCircle2,
      color: "text-(--status-running)",
    },
    {
      label: "Errors",
      value: errors,
      numericValue: errors as number | undefined,
      Icon: AlertCircle,
      color: "text-(--status-error)",
    },
    {
      label: "Idle",
      value: idle,
      numericValue: idle as number | undefined,
      Icon: Clock,
      color: "text-(--text-tertiary)",
    },
    {
      label: "Tokens used",
      value:
        totalTokens >= 1_000_000
          ? `${(totalTokens / 1_000_000).toFixed(1)}M`
          : `${Math.round(totalTokens / 1_000)}K`,
      numericValue: undefined as number | undefined,
      Icon: Activity,
      color: "text-(--brand-amber)",
    },
  ] as const;

  return (
    <div
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3"
      role="region"
      aria-label="Fleet metrics"
    >
      {METRICS.map(({ label, value, numericValue, Icon, color }, i) => (
        <motion.div
          key={label}
          className="panel flex items-center gap-3"
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ ...smoothTransition, delay: i * STAGGER.tight }}
        >
          <div className={`p-1.5 rounded-md bg-(--bg-elevated) ${color}`}>
            <Icon className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-mono font-bold text-(--text-primary)">
              {numericValue !== undefined ? <AnimatedValue value={numericValue} /> : value}
            </p>
            <p className="text-[11px] text-(--text-tertiary) mt-0.5">{label}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
