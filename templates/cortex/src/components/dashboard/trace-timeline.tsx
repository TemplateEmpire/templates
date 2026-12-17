"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { traceSteps, TraceStep } from "@/lib/mock-data";
import { Badge } from "@/components/ui/badge";
import { AIDisclosure } from "@/components/ui/ai-disclosure";
import { ChevronRight, MessageSquare, Wrench, CornerDownRight, Brain } from "lucide-react";
import { smoothTransition } from "@/lib/animations";
import { STAGGER } from "@/lib/tokens";

const TYPE_META: Record<TraceStep["type"], { label: string; Icon: React.ComponentType<{ className?: string }>; variant: "cyan" | "amber" | "default" | "idle" }> = {
  thought:     { label: "Thought",     Icon: Brain,           variant: "idle" },
  tool_call:   { label: "Tool Call",   Icon: Wrench,          variant: "amber" },
  tool_result: { label: "Result",      Icon: CornerDownRight, variant: "default" },
  response:    { label: "Response",    Icon: MessageSquare,   variant: "cyan" },
};

function TraceItem({ step, index }: { step: TraceStep; index: number }) {
  const [open, setOpen] = useState(index === 0);
  const { label, Icon, variant } = TYPE_META[step.type];

  return (
    <motion.li
      className="relative pl-7"
      initial={{ opacity: 0, x: -12 }}
      whileInView={{ opacity: 1, x: 0 }}
      viewport={{ once: true }}
      transition={{ ...smoothTransition, delay: index * STAGGER.tight }}
    >
      {/* Vertical line */}
      <span
        className="absolute left-2.5 top-5 bottom-0 w-px bg-(--border-default)"
        aria-hidden="true"
      />
      {/* Dot */}
      <span
        className="absolute left-0 top-3.5 w-5 h-5 rounded-full border border-(--border-default) bg-(--bg-surface) flex items-center justify-center"
        aria-hidden="true"
      >
        <Icon className="w-2.5 h-2.5 text-(--text-tertiary)" />
      </span>

      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-2 pt-3 pb-1 text-left hover:text-(--text-primary) transition-colors group"
        aria-expanded={open}
      >
        <Badge variant={variant} className="shrink-0">{label}</Badge>
        {(step.type === "response" || step.type === "thought") && (
          <AIDisclosure variant="badge" className="shrink-0" />
        )}
        {step.tool && (
          <span className="text-xs font-mono text-(--brand-violet) shrink-0">{step.tool}</span>
        )}
        <span className="text-[11px] text-(--text-tertiary) ml-auto shrink-0 font-mono">{step.timestamp}</span>
        <motion.span
          animate={{ rotate: open ? 90 : 0 }}
          transition={{ duration: 0.2 }}
        >
          <ChevronRight className="w-3.5 h-3.5 text-(--text-tertiary) shrink-0" aria-hidden="true" />
        </motion.span>
      </button>

      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className="mt-1 mb-3 rounded-lg bg-(--bg-panel) border border-(--border-default) p-3 overflow-x-auto">
              <pre className="mono text-xs text-(--text-secondary) whitespace-pre-wrap break-all leading-relaxed">
                {step.content}
              </pre>
              {step.durationMs !== undefined && (
                <p className="text-[10px] font-mono text-(--text-tertiary) mt-2">
                  {step.durationMs}ms
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.li>
  );
}

export function TraceTimeline() {
  return (
    <div className="panel">
      <div className="px-4 py-3 border-b border-(--border-default) flex items-center justify-between">
        <h2 className="text-sm font-semibold text-(--text-primary)">Reasoning Trace</h2>
        <span className="text-xs font-mono text-(--text-tertiary)">
          {traceSteps.length} steps
        </span>
      </div>
      <ul className="p-4 flex flex-col gap-0" aria-label="Reasoning trace steps">
        {traceSteps.map((step, i) => (
          <TraceItem key={step.id} step={step} index={i} />
        ))}
      </ul>
    </div>
  );
}
