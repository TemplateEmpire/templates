"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import { gsap } from "@/lib/gsap";

type TweenVars = Parameters<typeof gsap.to>[1];

interface TerminalStep {
  cmd: string;
  output: string;
  outputColor: string;
}

const STEPS: TerminalStep[] = [
  {
    cmd: "cortex deploy research-coordinator",
    output: "✓ Agent deployed · 0.8s · 3 tasks queued",
    outputColor: "var(--status-running)",
  },
  {
    cmd: "cortex run --workflow audit-pipeline --parallel 3",
    output: "✓ Workflow started · 3 agents spawned",
    outputColor: "var(--status-running)",
  },
  {
    cmd: "cortex watch --agent security-auditor --verbose",
    output: "● Monitoring · 2 active tasks · 99.4% confidence",
    outputColor: "var(--brand-violet)",
  },
];

/**
 * Live terminal that cycles through agent deployment commands using GSAP
 * TextPlugin for a character-by-character typing effect.
 * Respects prefers-reduced-motion by showing the final step instantly.
 */
export function HeroTerminal() {
  const containerRef = useRef<HTMLDivElement>(null);
  const promptRef = useRef<HTMLSpanElement>(null);
  const outputRef = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;

      if (prefersReduced) {
        const last = STEPS[STEPS.length - 1];
        if (promptRef.current) promptRef.current.textContent = last.cmd;
        if (outputRef.current) {
          outputRef.current.textContent = last.output;
          outputRef.current.style.color = last.outputColor;
          outputRef.current.style.opacity = "1";
        }
        return;
      }

      let stepIndex = 0;

      function runStep() {
        const step = STEPS[stepIndex % STEPS.length];
        stepIndex++;

        const tl = gsap.timeline({
          onComplete: () => { gsap.delayedCall(2.4, runStep); },
        });

        // Clear previous content
        tl.set(promptRef.current, { text: "" } as unknown as TweenVars);
        tl.set(outputRef.current, { opacity: 0 });
        if (outputRef.current) outputRef.current.textContent = "";

        // Type the command character by character
        tl.to(promptRef.current, {
          duration: step.cmd.length * 0.038,
          text: { value: step.cmd, delimiter: "" },
          ease: "none",
        } as unknown as TweenVars);

        // Set output content and fade in
        tl.call(
          () => {
            if (outputRef.current) {
              outputRef.current.textContent = step.output;
              outputRef.current.style.color = step.outputColor;
            }
          },
          undefined,
          "+=0.22"
        );
        tl.to(outputRef.current, { opacity: 1, duration: 0.28 }, "<");
      }

      // Small initial delay before first animation
      gsap.delayedCall(0.6, runStep);
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      className="bg-(--bg-panel) px-4 py-3 border-t border-(--border-default)"
      role="status"
      aria-live="polite"
      aria-label="Live agent deployment terminal"
    >
      <p className="mono text-(--text-tertiary) flex items-baseline gap-1 min-h-[1.5em]">
        <span className="text-(--brand-violet)" aria-hidden="true">$</span>
        <span ref={promptRef} className="ml-1 flex-1 break-all" />
        <span className="terminal-cursor" aria-hidden="true" />
      </p>
      <p
        ref={outputRef}
        className="mono text-xs mt-1 min-h-[1.2em]"
        style={{ opacity: 0 }}
      />
    </div>
  );
}
