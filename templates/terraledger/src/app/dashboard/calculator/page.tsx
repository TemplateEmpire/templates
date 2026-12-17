"use client";

import { useState } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "motion/react";
import { useReducedMotion } from "@/lib/use-reduced-motion";

import { EnergyStep, FleetStep, SupplyChainStep, STEPS, INITIAL_CALC_STATE } from "@/components/dashboard/calculator-steps";
// Recharts is only rendered after the 4-step wizard — code-split so the chart
// lib doesn't ship in the initial /dashboard/calculator bundle.
const CalculatorResults = dynamic(
  () => import("@/components/dashboard/calculator-results").then((m) => ({ default: m.CalculatorResults })),
  { ssr: false },
);
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { CheckCircle2, ArrowRight, ArrowLeft } from "lucide-react";
import type { CalcState } from "@/components/dashboard/calculator-steps";

function StepIndicator({ step }: { step: number }) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <div className="mb-8">
      <div className="relative h-1 w-full rounded-full bg-border mb-5 overflow-hidden">
        <motion.div
          className="absolute left-0 top-0 h-full rounded-full bg-[color:var(--scope-1)]"
          animate={{ width: `${(step / (STEPS.length - 1)) * 100}%` }}
          transition={{ duration: shouldReduceMotion ? 0 : 0.4, ease: "easeOut" }}
        />
      </div>

      <div className="flex items-center gap-0">
        {STEPS.map((label, i) => (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center gap-1.5">
              <motion.div
                animate={{
                  scale: i === step ? 1.1 : 1,
                  borderColor: i <= step ? "var(--scope-1)" : "var(--border)",
                  backgroundColor: i < step ? "var(--scope-1)" : "transparent",
                }}
                transition={{ duration: shouldReduceMotion ? 0 : 0.2 }}
                className="h-8 w-8 rounded-full flex items-center justify-center text-sm font-semibold border-2"
                style={{
                  // use semantic foreground-on-scope token so the
                  // active-step label inherits the right contrast in both
                  // themes instead of hardcoding white.
                  color: i < step ? "var(--primary-foreground)" : i === step ? "var(--scope-1)" : "var(--muted-foreground)",
                }}
              >
                {i < step ? <CheckCircle2 className="h-4 w-4" /> : i + 1}
              </motion.div>
              <span className={cn(
                "text-[10px] font-medium text-center max-w-[4rem] sm:max-w-none sm:whitespace-nowrap",
                i === step ? "text-foreground" : "text-muted-foreground",
              )}>
                {label}
              </span>
            </div>
            {i < STEPS.length - 1 && (
              <div className="flex-1 h-0.5 mx-2 -mt-5 bg-transparent" />
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function CalculatorPage() {
  const [step, setStep]     = useState(0);
  const [dir, setDir]       = useState(1);
  const [state, setState]   = useState<CalcState>(INITIAL_CALC_STATE);
  const [done, setDone]     = useState(false);

  function next() { setDir(1); if (step < 2) setStep(step + 1); else setDone(true); }
  function back() { setDir(-1); if (done) { setDone(false); } else setStep(step - 1); }
  function restart() { setStep(0); setDir(1); setState(INITIAL_CALC_STATE); setDone(false); }

  const s1 = state.energy.diesel * 0.01 + state.energy.naturalGas * 0.005;
  const s2 = state.energy.electricity * 0.000233;
  const s3 = state.supplyChain.annualSpend * state.supplyChain.industryFactor * 1000;

  const variants = {
    enter:  (d: number) => ({ opacity: 0, x: d > 0 ? 40 : -40 }),
    center: { opacity: 1, x: 0 },
    exit:   (d: number) => ({ opacity: 0, x: d > 0 ? -40 : 40 }),
  };

  return (
    <>
      <div className="max-w-xl mx-auto">
        <motion.div
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="bg-card rounded-xl border border-border p-6 shadow-sm"
        >
          {!done && <StepIndicator step={step} />}

          <AnimatePresence mode="wait" custom={dir}>
            {!done ? (
              <motion.div key={step} custom={dir} variants={variants}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: 0.22, ease: "easeInOut" }}
                className="space-y-5"
              >
                {step === 0 && <EnergyStep state={state} setState={setState} />}
                {step === 1 && <FleetStep state={state} setState={setState} />}
                {step === 2 && <SupplyChainStep state={state} setState={setState} />}
              </motion.div>
            ) : (
              <motion.div key="result" custom={dir} variants={variants}
                initial="enter" animate="center" exit="exit"
                transition={{ duration: 0.22, ease: "easeInOut" }}
                role="status"
                aria-live="polite"
                aria-atomic="true"
              >
                <CalculatorResults s1={s1} s2={s2} s3={s3} onRestart={restart} />
              </motion.div>
            )}
          </AnimatePresence>

          {!done && (
            <div className={cn("flex mt-6 gap-3", step > 0 ? "justify-between" : "justify-end")}>
              {step > 0 && (
                <Button variant="outline" size="sm" onClick={back} className="gap-1.5 min-h-11 min-w-11">
                  <ArrowLeft className="h-3.5 w-3.5" /> Back
                </Button>
              )}
              <Button size="sm" onClick={next} className="gap-1.5 min-h-11 min-w-11">
                {step < 2 ? (
                  <><span>Next: {STEPS[step + 1]}</span><ArrowRight className="h-3.5 w-3.5" /></>
                ) : (
                  <><span>Calculate my emissions</span><ArrowRight className="h-3.5 w-3.5" /></>
                )}
              </Button>
            </div>
          )}
        </motion.div>
      </div>
    </>
  );
}
